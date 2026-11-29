import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const GMP_ATTRIBUTION_ID = 'gmp_mcp_codeassist_v1_aistudio';

const MALAYSIA_DESTINATIONS = [
  { id: 'kl', name: 'Kuala Lumpur', lat: 3.1579, lng: 101.7116 },
  { id: 'genting', name: 'Genting Highlands', lat: 3.4236, lng: 101.7932 },
  { id: 'langkawi', name: 'Langkawi', lat: 6.2712, lng: 99.7294 },
] as const;

interface RawWeatherResponse {
  ok: boolean;
  status: number;
  quotaExceeded: boolean;
  data?: unknown;
  errorMessage?: string;
}

interface LocationPhotoResult {
  src: string;
  alt: string;
  caption: string;
  source: 'google_places' | 'unsplash' | 'wikimedia';
  attributionName?: string;
  attributionUrl?: string;
}

const PLACES_PHOTO_NAME_RE = /^places\/[A-Za-z0-9_-]+\/photos\/[A-Za-z0-9_-]+$/;
const NON_SCENIC_FILENAME_RE =
  /map|logo|flag|icon|diagram|coat|plan|chart|route|locator|blank|sign|ticket|poster|menu|stamp|seal|badge|emblem|banner|screenshot|wheelchair|ramp|telephone|toilet|restroom|parking|elevator|escalator|construction|kiosk|counter|receipt|invoice|brochure|leaflet|timetable|schedule|bus_stop|car_park|exit_sign/i;

// Cooldown tracker when Places API hits quota so carousels don't stall on 429s
let placesQuotaCooldownUntil = 0;

// Short-lived in-memory cache ONLY for Unsplash & Wikimedia Commons results
// (NEVER caches Google Maps Places photo resource names per Google Maps Platform ToS §3.2.3(b))
const nonGmpCache = new Map<
  string,
  { expiresAt: number; photos: LocationPhotoResult[] }
>();
const NON_GMP_CACHE_TTL_MS = 15 * 60 * 1000;
const NON_GMP_CACHE_MAX_ENTRIES = 120;

function sanitizeHttpsUrl(raw?: string | null): string | undefined {
  if (!raw || typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  const normalized = trimmed.startsWith('//') ? `https:${trimmed}` : trimmed;
  try {
    const parsed = new URL(normalized);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return undefined;
  }
  return undefined;
}

function stripHtmlTags(input?: string): string {
  if (!input) return '';
  return input
    .replace(/<[^>]*>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function cleanWikimediaTitle(fileTitle: string, fallbackLocation: string): string {
  const withoutPrefix = fileTitle
    .replace(/^File:/i, '')
    .replace(/\.[a-z0-9]+$/i, '')
    .replace(/[_]+/g, ' ')
    .replace(/\s*\(\d{4,}\)\s*/g, ' ')
    .replace(/\s+\d{6,}\s*$/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (!withoutPrefix || withoutPrefix.length < 4) {
    return fallbackLocation;
  }
  return withoutPrefix.length > 72
    ? `${withoutPrefix.slice(0, 69).trim()}...`
    : withoutPrefix;
}

function normalizeDedupKey(url: string): string {
  try {
    const u = new URL(url);
    return `${u.origin}${u.pathname}`.toLowerCase();
  } catch {
    return url.trim().toLowerCase();
  }
}

function getCachedNonGmp(key: string): LocationPhotoResult[] | null {
  const hit = nonGmpCache.get(key);
  if (!hit) return null;
  if (Date.now() > hit.expiresAt) {
    nonGmpCache.delete(key);
    return null;
  }
  return hit.photos;
}

function setCachedNonGmp(key: string, photos: LocationPhotoResult[]): void {
  if (nonGmpCache.size >= NON_GMP_CACHE_MAX_ENTRIES) {
    const firstKey = nonGmpCache.keys().next().value;
    if (firstKey) nonGmpCache.delete(firstKey);
  }
  nonGmpCache.set(key, {
    expiresAt: Date.now() + NON_GMP_CACHE_TTL_MS,
    photos,
  });
}

async function fetchGooglePlacesPhotos(
  query: string,
  limit: number,
  excludeKeys: Set<string>,
  lat?: number,
  lng?: number
): Promise<{ photos: LocationPhotoResult[]; quotaExceeded: boolean }> {
  const apiKey =
    process.env.GOOGLE_MAPS_API_KEY || process.env.VITE_GOOGLE_MAPS_API_KEY;
  if (!apiKey || Date.now() < placesQuotaCooldownUntil) {
    return { photos: [], quotaExceeded: false };
  }

  try {
    const body: Record<string, unknown> = {
      textQuery: query,
      pageSize: 3,
      languageCode: 'en',
      regionCode: 'MY',
    };

    if (
      typeof lat === 'number' &&
      typeof lng === 'number' &&
      Number.isFinite(lat) &&
      Number.isFinite(lng)
    ) {
      body.locationBias = {
        circle: {
          center: { latitude: lat, longitude: lng },
          radius: 15000.0,
        },
      };
    }

    const searchRes = await fetch(
      'https://places.googleapis.com/v1/places:searchText',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Goog-Api-Key': apiKey,
          'X-Goog-FieldMask': 'places.id,places.displayName,places.photos',
          'X-Goog-Maps-Solution-ID': GMP_ATTRIBUTION_ID,
        },
        body: JSON.stringify(body),
      }
    );

    const searchJson = (await searchRes.json().catch(() => null)) as {
      places?: Array<{
        displayName?: { text?: string };
        photos?: Array<{
          name?: string;
          widthPx?: number;
          heightPx?: number;
          authorAttributions?: Array<{
            displayName?: string;
            uri?: string;
          }>;
        }>;
      }>;
      error?: { status?: string; message?: string };
    } | null;

    const errStatus = searchJson?.error?.status ?? '';
    const errMessage = searchJson?.error?.message ?? '';
    const isQuota =
      searchRes.status === 429 ||
      searchRes.status === 403 ||
      errStatus === 'RESOURCE_EXHAUSTED' ||
      errMessage.toLowerCase().includes('quota');

    if (isQuota) {
      placesQuotaCooldownUntil = Date.now() + 5 * 60 * 1000;
      return { photos: [], quotaExceeded: true };
    }

    if (!searchRes.ok || !searchJson?.places?.length) {
      return { photos: [], quotaExceeded: false };
    }

    // Collect candidate photos across top matched place(s), preferring landscape
    const candidates: Array<{
      name: string;
      placeLabel: string;
      isLandscape: boolean;
      attributionName?: string;
      attributionUrl?: string;
    }> = [];

    for (const place of searchJson.places) {
      const placeLabel = place.displayName?.text || query;
      for (const p of place.photos ?? []) {
        if (!p.name || !PLACES_PHOTO_NAME_RE.test(p.name)) continue;
        const w = p.widthPx ?? 0;
        const h = p.heightPx ?? 0;
        const attr = p.authorAttributions?.[0];
        candidates.push({
          name: p.name,
          placeLabel,
          isLandscape: w === 0 || h === 0 ? true : w >= h,
          attributionName: attr?.displayName?.trim() || undefined,
          attributionUrl: sanitizeHttpsUrl(attr?.uri),
        });
      }
      if (candidates.length >= limit * 2) break;
    }

    candidates.sort((a, b) => Number(b.isLandscape) - Number(a.isLandscape));

    const resolved: LocationPhotoResult[] = [];
    const seen = new Set<string>(excludeKeys);

    // Resolve fresh photoUri values via skipHttpRedirect=true (never embeds API key in img src)
    const slice = candidates.slice(0, Math.min(candidates.length, limit + 4));
    const mediaResults = await Promise.all(
      slice.map(async (cand) => {
        const mediaUrl = `https://places.googleapis.com/v1/${cand.name}/media?maxWidthPx=1000&skipHttpRedirect=true`;
        const mRes = await fetch(mediaUrl, {
          method: 'GET',
          headers: {
            'X-Goog-Api-Key': apiKey,
            'X-Goog-Maps-Solution-ID': GMP_ATTRIBUTION_ID,
          },
        });
        if (!mRes.ok) {
          if (mRes.status === 429 || mRes.status === 403) {
            placesQuotaCooldownUntil = Date.now() + 5 * 60 * 1000;
          }
          return null;
        }
        const mJson = (await mRes.json().catch(() => null)) as {
          photoUri?: string;
        } | null;
        const safeUri = sanitizeHttpsUrl(mJson?.photoUri);
        if (!safeUri) return null;
        return { cand, safeUri };
      })
    );

    for (const item of mediaResults) {
      if (!item || resolved.length >= limit) continue;
      const key = normalizeDedupKey(item.safeUri);
      if (seen.has(key)) continue;
      seen.add(key);
      resolved.push({
        src: item.safeUri,
        alt: `${item.cand.placeLabel} — Google Maps photo`,
        caption: item.cand.placeLabel,
        source: 'google_places',
        attributionName: item.cand.attributionName,
        attributionUrl: item.cand.attributionUrl,
      });
    }

    return { photos: resolved, quotaExceeded: false };
  } catch {
    return { photos: [], quotaExceeded: false };
  }
}

async function fetchUnsplashPhotos(
  query: string,
  limit: number,
  excludeKeys: Set<string>
): Promise<LocationPhotoResult[]> {
  const accessKey = process.env.UNSPLASH_ACCESS_KEY?.trim();
  if (!accessKey) return [];

  const cacheKey = `unsplash:${query.toLowerCase()}`;
  let pool = getCachedNonGmp(cacheKey);

  if (!pool) {
    try {
      const url = new URL('https://api.unsplash.com/search/photos');
      url.searchParams.set('query', query);
      url.searchParams.set('per_page', '12');
      url.searchParams.set('orientation', 'landscape');
      url.searchParams.set('content_filter', 'high');

      const res = await fetch(url.toString(), {
        headers: {
          Authorization: `Client-ID ${accessKey}`,
          'Accept-Version': 'v1',
        },
      });
      if (!res.ok) return [];

      const json = (await res.json().catch(() => null)) as {
        results?: Array<{
          id?: string;
          alt_description?: string | null;
          description?: string | null;
          urls?: { regular?: string; small?: string };
          user?: { name?: string; links?: { html?: string } };
        }>;
      } | null;

      pool = [];
      for (const item of json?.results ?? []) {
        const src = sanitizeHttpsUrl(item.urls?.regular || item.urls?.small);
        if (!src) continue;
        const caption =
          (item.alt_description || item.description || query)
            .trim()
            .replace(/^\w/, (c) => c.toUpperCase())
            .slice(0, 72) || query;
        const authorUrl = sanitizeHttpsUrl(item.user?.links?.html);
        pool.push({
          src,
          alt: item.alt_description || `${query} photograph`,
          caption,
          source: 'unsplash',
          attributionName: item.user?.name?.trim()
            ? `${item.user.name.trim()} · Unsplash`
            : 'Unsplash',
          attributionUrl: authorUrl,
        });
      }
      setCachedNonGmp(cacheKey, pool);
    } catch {
      return [];
    }
  }

  const out: LocationPhotoResult[] = [];
  const seen = new Set<string>(excludeKeys);
  for (const photo of pool) {
    if (out.length >= limit) break;
    const key = normalizeDedupKey(photo.src);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(photo);
  }
  return out;
}

async function fetchWikimediaLocationPhotos(
  query: string,
  limit: number,
  excludeKeys: Set<string>
): Promise<LocationPhotoResult[]> {
  const cacheKey = `wiki:${query.toLowerCase()}`;
  let pool = getCachedNonGmp(cacheKey);

  if (!pool) {
    try {
      const url = new URL('https://commons.wikimedia.org/w/api.php');
      url.searchParams.set('action', 'query');
      url.searchParams.set('generator', 'search');
      url.searchParams.set('gsrnamespace', '6');
      url.searchParams.set('gsrsearch', `${query} filetype:bitmap`);
      url.searchParams.set('gsrlimit', '24');
      url.searchParams.set('prop', 'imageinfo');
      url.searchParams.set('iiprop', 'url|size|mime|extmetadata');
      url.searchParams.set('iiurlwidth', '1000');
      url.searchParams.set('format', 'json');

      const res = await fetch(url.toString(), {
        headers: {
          Accept: 'application/json',
          'User-Agent': 'AlshuKL-MalaysiaTripPlanner/1.0',
        },
      });
      if (!res.ok) return [];

      const json = (await res.json().catch(() => null)) as {
        query?: {
          pages?: Record<
            string,
            {
              index?: number;
              title?: string;
              imageinfo?: Array<{
                thumburl?: string;
                url?: string;
                descriptionurl?: string;
                width?: number;
                height?: number;
                mime?: string;
                extmetadata?: {
                  Artist?: { value?: string };
                  ImageDescription?: { value?: string };
                };
              }>;
            }
          >;
        };
      } | null;

      const pages = Object.values(json?.query?.pages ?? {}).sort(
        (a, b) => (a.index ?? 999) - (b.index ?? 999)
      );

      pool = [];
      for (const page of pages) {
        const info = page.imageinfo?.[0];
        const title = page.title ?? '';
        if (!info) continue;
        if (info.mime !== 'image/jpeg' && info.mime !== 'image/webp') continue;
        const w = info.width ?? 0;
        const h = info.height ?? 0;
        if (w < 680 || h < 400) continue;
        const ratio = w / h;
        if (ratio < 1.12 || ratio > 2.4) continue;
        if (NON_SCENIC_FILENAME_RE.test(title)) continue;

        const src = sanitizeHttpsUrl(info.thumburl || info.url);
        if (!src) continue;

        const artistRaw = stripHtmlTags(info.extmetadata?.Artist?.value);
        const artist =
          artistRaw && artistRaw.length <= 42
            ? artistRaw
            : artistRaw
              ? `${artistRaw.slice(0, 39).trim()}...`
              : undefined;

        const caption = cleanWikimediaTitle(title, query);
        pool.push({
          src,
          alt: `${caption} (${query})`,
          caption,
          source: 'wikimedia',
          attributionName: artist
            ? `${artist} · Wikimedia`
            : 'Wikimedia Commons',
          attributionUrl: sanitizeHttpsUrl(info.descriptionurl),
        });
      }
      setCachedNonGmp(cacheKey, pool);
    } catch {
      return [];
    }
  }

  const out: LocationPhotoResult[] = [];
  const seen = new Set<string>(excludeKeys);
  for (const photo of pool) {
    if (out.length >= limit) break;
    const key = normalizeDedupKey(photo.src);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(photo);
  }
  return out;
}

async function fetchGmpWeather(url: string): Promise<RawWeatherResponse> {
  const res = await fetch(url, {
    method: 'GET',
    headers: {
      'X-Goog-Maps-Solution-ID': GMP_ATTRIBUTION_ID,
    },
  });

  const text = await res.text();
  let parsed: Record<string, unknown> | undefined;
  try {
    parsed = text ? (JSON.parse(text) as Record<string, unknown>) : undefined;
  } catch {
    parsed = undefined;
  }

  const errObj = parsed?.error as Record<string, unknown> | undefined;
  const errStatus = typeof errObj?.status === 'string' ? errObj.status : '';
  const errMessage =
    typeof errObj?.message === 'string'
      ? errObj.message
      : `Weather API returned ${res.status}`;

  const quotaExceeded =
    res.status === 429 ||
    errStatus === 'RESOURCE_EXHAUSTED' ||
    errMessage.toLowerCase().includes('quota');

  if (!res.ok) {
    return {
      ok: false,
      status: res.status,
      quotaExceeded,
      errorMessage: errMessage,
    };
  }

  return {
    ok: true,
    status: res.status,
    quotaExceeded: false,
    data: parsed,
  };
}

async function startServer() {
  const app = express();

  app.get('/api/maps/config', (_req, res) => {
    const apiKey =
      process.env.VITE_GOOGLE_MAPS_API_KEY ||
      process.env.GOOGLE_MAPS_API_KEY ||
      '';
    res.setHeader('Cache-Control', 'no-store');
    res.json({ apiKey });
  });

  /**
   * Dynamic Location Photo Search Endpoint
   * Priority:
   *   1. Google Maps Places API (New) Text Search + Place Photos (skipHttpRedirect=true)
   *   2. Unsplash Search API (when UNSPLASH_ACCESS_KEY is configured)
   *   3. Wikimedia Commons real-location photography search
   * Supports cross-activity deduplication via `exclude` URL list.
   */
  app.get('/api/location-photos', async (req, res) => {
    const rawQuery =
      typeof req.query.query === 'string' ? req.query.query.trim() : '';
    const rawAltQuery =
      typeof req.query.altQuery === 'string' ? req.query.altQuery.trim() : '';
    const rawLimit = Number(req.query.limit ?? 4);
    const limit = Number.isFinite(rawLimit)
      ? Math.max(1, Math.min(6, Math.floor(rawLimit)))
      : 4;

    if (!rawQuery || rawQuery.length > 140) {
      res.status(400).json({ error: 'Valid location query is required.' });
      return;
    }

    const latNum =
      typeof req.query.lat === 'string' && req.query.lat !== ''
        ? Number(req.query.lat)
        : undefined;
    const lngNum =
      typeof req.query.lng === 'string' && req.query.lng !== ''
        ? Number(req.query.lng)
        : undefined;
    const validCoords =
      typeof latNum === 'number' &&
      typeof lngNum === 'number' &&
      Number.isFinite(latNum) &&
      Number.isFinite(lngNum) &&
      Math.abs(latNum) <= 90 &&
      Math.abs(lngNum) <= 180;

    const excludeRaw =
      typeof req.query.exclude === 'string' ? req.query.exclude : '';
    const excludeKeys = new Set<string>();
    if (excludeRaw) {
      const items = excludeRaw.split(',').slice(0, 200);
      for (const item of items) {
        const trimmed = item.trim();
        if (trimmed) excludeKeys.add(normalizeDedupKey(trimmed));
      }
    }

    const collected: LocationPhotoResult[] = [];
    const seen = new Set<string>(excludeKeys);

    const addUnique = (items: LocationPhotoResult[]) => {
      for (const item of items) {
        if (collected.length >= limit) break;
        const key = normalizeDedupKey(item.src);
        if (seen.has(key)) continue;
        seen.add(key);
        collected.push(item);
      }
    };

    // 1. Google Maps Places API (New) — authentic Google Maps place photos
    const placesRes = await fetchGooglePlacesPhotos(
      rawQuery,
      limit,
      seen,
      validCoords ? latNum : undefined,
      validCoords ? lngNum : undefined
    );
    addUnique(placesRes.photos);

    // 2. Unsplash Search API (when UNSPLASH_ACCESS_KEY is set on server)
    if (collected.length < limit) {
      const unsplashMain = await fetchUnsplashPhotos(
        rawQuery,
        limit - collected.length,
        seen
      );
      addUnique(unsplashMain);
    }

    // 3. Wikimedia Commons live location photography search (primary query)
    if (collected.length < limit) {
      const wikiMain = await fetchWikimediaLocationPhotos(
        rawQuery,
        limit - collected.length,
        seen
      );
      addUnique(wikiMain);
    }

    // 4. Secondary location query (still strictly same venue/area) if under limit
    if (collected.length < limit && rawAltQuery && rawAltQuery.length <= 140) {
      const unsplashAlt = await fetchUnsplashPhotos(
        rawAltQuery,
        limit - collected.length,
        seen
      );
      addUnique(unsplashAlt);

      if (collected.length < limit) {
        const wikiAlt = await fetchWikimediaLocationPhotos(
          rawAltQuery,
          limit - collected.length,
          seen
        );
        addUnique(wikiAlt);
      }
    }

    res.setHeader('Cache-Control', 'no-store');
    res.json({
      query: rawQuery,
      photos: collected,
      placesQuotaExceeded: placesRes.quotaExceeded,
    });
  });

  app.get('/api/weather/summary', async (_req, res) => {
    const apiKey =
      process.env.GOOGLE_MAPS_API_KEY || process.env.VITE_GOOGLE_MAPS_API_KEY;

    if (!apiKey) {
      res.status(503).json({
        error: 'Google Maps Platform API key is not configured on the server.',
        missingApiKey: true,
      });
      return;
    }

    try {
      const results = await Promise.all(
        MALAYSIA_DESTINATIONS.map(async (dest) => {
          const currentUrl = new URL(
            'https://weather.googleapis.com/v1/currentConditions:lookup'
          );
          currentUrl.searchParams.set('key', apiKey);
          currentUrl.searchParams.set('location.latitude', String(dest.lat));
          currentUrl.searchParams.set('location.longitude', String(dest.lng));
          currentUrl.searchParams.set('unitsSystem', 'METRIC');

          const dailyUrl = new URL(
            'https://weather.googleapis.com/v1/forecast/days:lookup'
          );
          dailyUrl.searchParams.set('key', apiKey);
          dailyUrl.searchParams.set('location.latitude', String(dest.lat));
          dailyUrl.searchParams.set('location.longitude', String(dest.lng));
          dailyUrl.searchParams.set('days', '5');
          dailyUrl.searchParams.set('pageSize', '5');
          dailyUrl.searchParams.set('unitsSystem', 'METRIC');

          const [currentRes, dailyRes] = await Promise.all([
            fetchGmpWeather(currentUrl.toString()),
            fetchGmpWeather(dailyUrl.toString()),
          ]);

          return {
            id: dest.id,
            name: dest.name,
            currentRes,
            dailyRes,
          };
        })
      );

      const quotaHit = results.some(
        (r) => r.currentRes.quotaExceeded || r.dailyRes.quotaExceeded
      );
      if (quotaHit) {
        res.status(429).json({
          error: 'Google Maps Platform Weather API quota exceeded.',
          status: 'RESOURCE_EXHAUSTED',
          quotaExceeded: true,
        });
        return;
      }

      const destinations: Record<
        string,
        {
          current: unknown | null;
          daily: unknown | null;
          error?: string;
        }
      > = {};

      let anySucceeded = false;
      for (const item of results) {
        if (item.currentRes.ok || item.dailyRes.ok) {
          anySucceeded = true;
        }
        destinations[item.id] = {
          current: item.currentRes.ok ? item.currentRes.data : null,
          daily: item.dailyRes.ok ? item.dailyRes.data : null,
          error:
            !item.currentRes.ok && !item.dailyRes.ok
              ? item.currentRes.errorMessage || item.dailyRes.errorMessage
              : undefined,
        };
      }

      if (!anySucceeded) {
        const firstErr =
          results[0]?.currentRes.errorMessage ||
          'Unable to load live weather conditions.';
        res.status(502).json({
          error: firstErr,
          destinations,
        });
        return;
      }

      res.json({
        fetchedAt: new Date().toISOString(),
        source: 'Google Maps Platform Weather API',
        destinations,
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unexpected weather lookup failure.';
      res.status(502).json({ error: message });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';
  const distDir = path.resolve(__dirname, 'dist');

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AlshuKL server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
