import { useEffect, useMemo, useState } from 'react';
import {
  buildRouteCoordsParam,
  parseOsrmRouteResponse,
  type RouteCoord,
  type RoutePathPayload,
} from '../utils/routePath';

const SESSION_CACHE_PREFIX = 'alshukl_route_path_v1:';
const memoryRouteCache = new Map<string, RouteCoord[]>();

function readSessionCachedRoute(cacheKey: string): RouteCoord[] | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(SESSION_CACHE_PREFIX + cacheKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed) || parsed.length < 2) return null;
    const valid = parsed.every(
      (p) =>
        p &&
        typeof p === 'object' &&
        typeof (p as RouteCoord).lat === 'number' &&
        typeof (p as RouteCoord).lng === 'number'
    );
    return valid ? (parsed as RouteCoord[]) : null;
  } catch {
    return null;
  }
}

function writeSessionCachedRoute(cacheKey: string, path: RouteCoord[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(
      SESSION_CACHE_PREFIX + cacheKey,
      JSON.stringify(path)
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function useDayRoutePath(stops: RouteCoord[]): RouteCoord[] {
  const coordsParam = useMemo(() => buildRouteCoordsParam(stops), [stops]);

  const [resolvedPath, setResolvedPath] = useState<RouteCoord[]>(() => {
    if (!coordsParam) return stops;
    return (
      memoryRouteCache.get(coordsParam) ??
      readSessionCachedRoute(coordsParam) ??
      stops
    );
  });

  useEffect(() => {
    if (stops.length < 2 || !coordsParam) {
      setResolvedPath(stops);
      return;
    }

    const cached =
      memoryRouteCache.get(coordsParam) ?? readSessionCachedRoute(coordsParam);
    if (cached) {
      memoryRouteCache.set(coordsParam, cached);
      setResolvedPath(cached);
      return;
    }

    // Immediately show baseline endpoints while road path resolves
    setResolvedPath(stops);

    const controller = new AbortController();

    async function loadRoadPath() {
      // 1. Try backend/Vercel edge-cached /api/route-path first
      try {
        const apiRes = await fetch(
          `/api/route-path?coords=${encodeURIComponent(coordsParam)}`,
          { signal: controller.signal }
        );
        if (apiRes.ok) {
          const data = (await apiRes.json()) as Partial<RoutePathPayload>;
          if (
            data.source === 'osrm' &&
            Array.isArray(data.path) &&
            data.path.length >= 2
          ) {
            memoryRouteCache.set(coordsParam, data.path);
            writeSessionCachedRoute(coordsParam, data.path);
            setResolvedPath(data.path);
            return;
          }
        }
      } catch {
        if (controller.signal.aborted) return;
      }

      // 2. Client-side CORS fallback directly to OSRM (e.g. static preview hosts)
      try {
        const osrmRes = await fetch(
          `https://router.project-osrm.org/route/v1/driving/${coordsParam}?overview=full&geometries=geojson`,
          { signal: controller.signal }
        );
        if (!osrmRes.ok) return;
        const json = await osrmRes.json().catch(() => null);
        const parsed = parseOsrmRouteResponse(json, stops);
        if (parsed && parsed.path.length >= 2 && !controller.signal.aborted) {
          memoryRouteCache.set(coordsParam, parsed.path);
          writeSessionCachedRoute(coordsParam, parsed.path);
          setResolvedPath(parsed.path);
        }
      } catch {
        // Keep baseline stop-to-stop polyline if offline/aborted
      }
    }

    loadRoadPath();

    return () => {
      controller.abort();
    };
  }, [coordsParam, stops]);

  return resolvedPath;
}
