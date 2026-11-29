import { useEffect, useRef, useState } from 'react';
import type { LocationPhotoSpec } from '../data/galleries';
import type { GalleryImage } from '../types/trip';

export function normalizePhotoUrl(url: string): string {
  try {
    const parsed = new URL(url, 'http://localhost');
    return `${parsed.origin}${parsed.pathname}`.toLowerCase();
  } catch {
    return url.trim().toLowerCase();
  }
}

/**
 * Pure helper guaranteeing zero duplicate photos inside a single activity
 * and excluding any URLs already claimed by other activities in the same scope.
 */
export function deduplicateGalleryImages(
  images: GalleryImage[],
  excludedNormalizedUrls?: Set<string>,
  maxCount = 4
): GalleryImage[] {
  const seen = new Set<string>(excludedNormalizedUrls);
  const unique: GalleryImage[] = [];

  for (const img of images) {
    if (!img?.src) continue;
    const key = normalizePhotoUrl(img.src);
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push(img);
    if (unique.length >= maxCount) break;
  }

  return unique;
}

/* ── Global Cross-Activity Deduplication Registry & Request Queue ──────────
 * Scoped by context prefix ('slot' | 'stay' | 'exp') so:
 *  - Zero photos repeat across ANY two activities across Days 1–9
 *  - Zero photos repeat across ANY two stays in Explore
 *  - Zero photos repeat across ANY two activities in Explore
 * ─────────────────────────────────────────────────────────────────────────── */

const resolvedCache = new Map<string, GalleryImage[]>();
const claimedByScope = new Map<string, Map<string, Set<string>>>();
const inFlightRequests = new Map<string, Promise<GalleryImage[]>>();

const MAX_CONCURRENT_FETCHES = 3;
let activeFetchCount = 0;
const pendingQueue: Array<() => void> = [];

function getScopeKey(contextId: string): string {
  const colonIdx = contextId.indexOf(':');
  return colonIdx > 0 ? contextId.slice(0, colonIdx) : 'default';
}

function getOtherClaimedUrls(contextId: string): Set<string> {
  const scope = getScopeKey(contextId);
  const scopeMap = claimedByScope.get(scope);
  const excluded = new Set<string>();
  if (!scopeMap) return excluded;
  for (const [ownerId, urls] of scopeMap.entries()) {
    if (ownerId === contextId) continue;
    for (const u of urls) excluded.add(u);
  }
  return excluded;
}

function claimUrlsForContext(contextId: string, images: GalleryImage[]): void {
  const scope = getScopeKey(contextId);
  let scopeMap = claimedByScope.get(scope);
  if (!scopeMap) {
    scopeMap = new Map<string, Set<string>>();
    claimedByScope.set(scope, scopeMap);
  }
  const owned = new Set<string>();
  for (const img of images) {
    owned.add(normalizePhotoUrl(img.src));
  }
  scopeMap.set(contextId, owned);
}

function runQueued<T>(task: () => Promise<T>): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const start = () => {
      activeFetchCount++;
      task()
        .then(resolve, reject)
        .finally(() => {
          activeFetchCount--;
          const next = pendingQueue.shift();
          if (next) next();
        });
    };
    if (activeFetchCount < MAX_CONCURRENT_FETCHES) {
      start();
    } else {
      pendingQueue.push(start);
    }
  });
}

const NON_SCENIC_FILENAME_RE =
  /map|logo|flag|icon|diagram|coat|plan|chart|route|locator|blank|sign|ticket|poster|menu|stamp|seal|badge|emblem|banner|screenshot|wheelchair|ramp|telephone|toilet|restroom|parking|elevator|escalator|construction|kiosk|counter|receipt|invoice|brochure|leaflet|timetable|schedule|bus_stop|car_park|exit_sign/i;

function cleanWikimediaTitle(fileTitle: string, fallback: string): string {
  const cleaned = fileTitle
    .replace(/^File:/i, '')
    .replace(/\.[a-z0-9]+$/i, '')
    .replace(/[_]+/g, ' ')
    .replace(/\s*\(\d{4,}\)\s*/g, ' ')
    .replace(/\s+\d{6,}\s*$/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned || cleaned.length < 4) return fallback;
  return cleaned.length > 72 ? `${cleaned.slice(0, 69).trim()}...` : cleaned;
}

async function fetchWikimediaClientFallback(
  query: string,
  limit: number,
  excluded: Set<string>
): Promise<GalleryImage[]> {
  try {
    const url = new URL('https://commons.wikimedia.org/w/api.php');
    url.searchParams.set('action', 'query');
    url.searchParams.set('generator', 'search');
    url.searchParams.set('gsrnamespace', '6');
    url.searchParams.set('gsrsearch', `${query} filetype:bitmap`);
    url.searchParams.set('gsrlimit', '18');
    url.searchParams.set('prop', 'imageinfo');
    url.searchParams.set('iiprop', 'url|size|mime');
    url.searchParams.set('iiurlwidth', '1000');
    url.searchParams.set('format', 'json');
    url.searchParams.set('origin', '*');

    const res = await fetch(url.toString());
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
            }>;
          }
        >;
      };
    } | null;

    const pages = Object.values(json?.query?.pages ?? {}).sort(
      (a, b) => (a.index ?? 999) - (b.index ?? 999)
    );

    const out: GalleryImage[] = [];
    for (const page of pages) {
      if (out.length >= limit) break;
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

      const src = info.thumburl || info.url;
      if (!src || !src.startsWith('https://')) continue;
      const key = normalizePhotoUrl(src);
      if (excluded.has(key)) continue;
      excluded.add(key);

      const caption = cleanWikimediaTitle(title, query);
      out.push({
        src,
        alt: `${caption} (${query})`,
        caption,
        source: 'wikimedia',
        attributionName: 'Wikimedia Commons',
        attributionUrl: info.descriptionurl?.startsWith('https://')
          ? info.descriptionurl
          : undefined,
      });
    }
    return out;
  } catch {
    return [];
  }
}

const NON_GMP_SESSION_PREFIX = 'alshukl_photos_v1:';
const NON_GMP_SESSION_TTL_MS = 30 * 60 * 1000;

function readNonGmpSessionCache(contextId: string): GalleryImage[] | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(`${NON_GMP_SESSION_PREFIX}${contextId}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as {
      expiresAt?: number;
      images?: GalleryImage[];
    };
    if (!parsed?.expiresAt || Date.now() > parsed.expiresAt || !Array.isArray(parsed.images)) {
      window.sessionStorage.removeItem(`${NON_GMP_SESSION_PREFIX}${contextId}`);
      return null;
    }
    // Defensive check: never read back google_places entries
    if (parsed.images.some((img) => img?.source === 'google_places')) {
      window.sessionStorage.removeItem(`${NON_GMP_SESSION_PREFIX}${contextId}`);
      return null;
    }
    return parsed.images;
  } catch {
    return null;
  }
}

function writeNonGmpSessionCache(contextId: string, images: GalleryImage[]): void {
  if (typeof window === 'undefined') return;
  // Never store Google Places photos in browser storage (Google Maps Platform ToS §3.2.3(b))
  if (images.some((img) => img.source === 'google_places')) return;
  try {
    window.sessionStorage.setItem(
      `${NON_GMP_SESSION_PREFIX}${contextId}`,
      JSON.stringify({
        expiresAt: Date.now() + NON_GMP_SESSION_TTL_MS,
        images,
      })
    );
  } catch {
    // Ignore storage quota errors
  }
}

async function fetchPhotosForSpec(
  spec: LocationPhotoSpec,
  targetCount: number
): Promise<GalleryImage[]> {
  const cached = resolvedCache.get(spec.contextId);
  if (cached) return cached;

  const sessionCached = readNonGmpSessionCache(spec.contextId);
  if (sessionCached && sessionCached.length > 0) {
    const latestExcluded = getOtherClaimedUrls(spec.contextId);
    const deduped = deduplicateGalleryImages(sessionCached, latestExcluded, targetCount);
    if (deduped.length > 0) {
      claimUrlsForContext(spec.contextId, deduped);
      resolvedCache.set(spec.contextId, deduped);
      return deduped;
    }
  }

  const existingPromise = inFlightRequests.get(spec.contextId);
  if (existingPromise) return existingPromise;

  const promise = runQueued(async () => {
    // Re-check cache after queue wait
    const postQueueCached = resolvedCache.get(spec.contextId);
    if (postQueueCached) return postQueueCached;

    const excluded = getOtherClaimedUrls(spec.contextId);
    let livePhotos: GalleryImage[] = [];

    try {
      const params = new URLSearchParams({
        query: spec.query,
        limit: String(targetCount),
      });
      if (spec.altQuery) params.set('altQuery', spec.altQuery);
      if (typeof spec.lat === 'number' && typeof spec.lng === 'number') {
        params.set('lat', String(spec.lat));
        params.set('lng', String(spec.lng));
      }
      if (excluded.size > 0) {
        // Send compact list of already-claimed URLs so server skips them directly
        const excludeList = Array.from(excluded).slice(0, 120);
        params.set('exclude', excludeList.join(','));
      }

      const res = await fetch(`/api/location-photos?${params.toString()}`);
      if (res.ok) {
        const contentType = res.headers.get('content-type') || '';
        if (contentType.includes('application/json')) {
          const payload = (await res.json()) as {
            photos?: GalleryImage[];
          };
          if (Array.isArray(payload.photos)) {
            livePhotos = payload.photos;
          }
        }
      }
    } catch {
      livePhotos = [];
    }

    // Client-side CORS Wikimedia fallback when /api/location-photos is unavailable (e.g. static preview)
    if (livePhotos.length < targetCount) {
      const seenSoFar = new Set<string>(excluded);
      for (const p of livePhotos) seenSoFar.add(normalizePhotoUrl(p.src));
      const wikiPrimary = await fetchWikimediaClientFallback(
        spec.query,
        targetCount - livePhotos.length,
        seenSoFar
      );
      livePhotos = [...livePhotos, ...wikiPrimary];

      if (livePhotos.length < targetCount && spec.altQuery) {
        const wikiAlt = await fetchWikimediaClientFallback(
          spec.altQuery,
          targetCount - livePhotos.length,
          seenSoFar
        );
        livePhotos = [...livePhotos, ...wikiAlt];
      }
    }

    // Re-read claimed URLs right before merging (prevents races across concurrent fetches)
    const latestExcluded = getOtherClaimedUrls(spec.contextId);
    const mergedUnique = deduplicateGalleryImages(
      [...livePhotos, ...spec.fallbackImages],
      latestExcluded,
      targetCount
    );

    claimUrlsForContext(spec.contextId, mergedUnique);
    resolvedCache.set(spec.contextId, mergedUnique);
    writeNonGmpSessionCache(spec.contextId, mergedUnique);
    return mergedUnique;
  }).finally(() => {
    inFlightRequests.delete(spec.contextId);
  });

  inFlightRequests.set(spec.contextId, promise);
  return promise;
}

export interface UseLocationPhotosResult {
  images: GalleryImage[];
  isLoading: boolean;
  containerRef: React.RefObject<HTMLDivElement | null>;
}

export function useLocationPhotos(
  spec: LocationPhotoSpec | null,
  targetCount = 4
): UseLocationPhotosResult {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(false);

  const cachedNow = spec ? resolvedCache.get(spec.contextId) : undefined;
  const [images, setImages] = useState<GalleryImage[]>(() => {
    if (!spec) return [];
    return cachedNow ?? [];
  });
  const [isLoading, setIsLoading] = useState<boolean>(
    () => Boolean(spec) && !cachedNow
  );

  // Observe when carousel enters or nears viewport (lazy-loads on demand)
  useEffect(() => {
    if (!spec) return;
    if (resolvedCache.has(spec.contextId)) {
      setInView(true);
      return;
    }

    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: '420px 0px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [spec?.contextId]);

  // Fetch live deduplicated photos once in view
  useEffect(() => {
    if (!spec || !inView) return;

    const cached = resolvedCache.get(spec.contextId);
    if (cached) {
      setImages(cached);
      setIsLoading(false);
      return;
    }

    let cancelled = false;
    setIsLoading(true);

    fetchPhotosForSpec(spec, targetCount).then((result) => {
      if (cancelled) return;
      setImages(result);
      setIsLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [spec?.contextId, spec?.query, spec?.altQuery, inView, targetCount]);

  return { images, isLoading, containerRef };
}
