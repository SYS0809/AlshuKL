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

async function fetchPhotosForSpec(
  spec: LocationPhotoSpec,
  targetCount: number
): Promise<GalleryImage[]> {
  const cached = resolvedCache.get(spec.contextId);
  if (cached) return cached;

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
        const payload = (await res.json()) as {
          photos?: GalleryImage[];
        };
        if (Array.isArray(payload.photos)) {
          livePhotos = payload.photos;
        }
      }
    } catch {
      livePhotos = [];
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
