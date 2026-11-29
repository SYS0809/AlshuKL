export interface RouteCoord {
  lat: number;
  lng: number;
}

export interface RoutePathPayload {
  path: RouteCoord[];
  distanceMeters: number;
  durationSeconds: number;
  snappedDistances: number[];
  source: 'osrm' | 'fallback';
}

const EARTH_RADIUS_M = 6_371_000;

export function haversineMeters(a: RouteCoord, b: RouteCoord): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h =
    sinLat * sinLat +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinLng * sinLng;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function isValidCoord(pt: unknown): pt is RouteCoord {
  if (!pt || typeof pt !== 'object') return false;
  const { lat, lng } = pt as Partial<RouteCoord>;
  return (
    typeof lat === 'number' &&
    typeof lng === 'number' &&
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    Math.abs(lat) <= 90 &&
    Math.abs(lng) <= 180
  );
}

/**
 * Formats stops into OSRM `lng,lat;lng,lat` coordinate string (5 decimals ~1.1m precision).
 */
export function buildRouteCoordsParam(stops: RouteCoord[]): string {
  return stops
    .filter(isValidCoord)
    .map((pt) => `${pt.lng.toFixed(5)},${pt.lat.toFixed(5)}`)
    .join(';');
}

/**
 * Parses `lng,lat;lng,lat` query string back into validated `{ lat, lng }[]` points.
 */
export function parseRouteCoordsParam(raw: string): RouteCoord[] {
  if (!raw || raw.length > 320) return [];
  const pairs = raw
    .split(';')
    .map((s) => s.trim())
    .filter(Boolean);

  if (pairs.length < 2 || pairs.length > 10) return [];

  const coords: RouteCoord[] = [];
  for (const pair of pairs) {
    const parts = pair.split(',');
    if (parts.length !== 2) return [];
    const lng = Number(parts[0]);
    const lat = Number(parts[1]);
    const pt = { lat, lng };
    if (!isValidCoord(pt)) return [];
    coords.push(pt);
  }
  return coords;
}

/**
 * Converts OSRM GeoJSON response into clean `{ lat, lng }[]` polyline vertices,
 * ensuring the path anchors cleanly to start/end marker pins and any non-road summit
 * waypoints (such as mountain cable-car peaks) while preserving street geometry.
 */
export function parseOsrmRouteResponse(
  payload: unknown,
  rawStops: RouteCoord[],
  endpointStitchThresholdMeters = 18,
  offRoadWaypointThresholdMeters = 550
): RoutePathPayload | null {
  if (!payload || typeof payload !== 'object' || rawStops.length < 2) {
    return null;
  }

  const data = payload as {
    code?: string;
    routes?: Array<{
      distance?: number;
      duration?: number;
      geometry?: {
        type?: string;
        coordinates?: Array<[number, number]>;
      };
    }>;
    waypoints?: Array<{
      distance?: number;
      location?: [number, number];
    }>;
  };

  if (data.code !== 'Ok' || !data.routes?.length) return null;

  const route = data.routes[0];
  const rawCoords = route.geometry?.coordinates;
  if (!Array.isArray(rawCoords) || rawCoords.length < 2) return null;

  const path: RouteCoord[] = [];
  for (const pair of rawCoords) {
    if (!Array.isArray(pair) || pair.length < 2) continue;
    const lng = Number(pair[0]);
    const lat = Number(pair[1]);
    const coord = { lat, lng };
    if (!isValidCoord(coord)) continue;
    const prev = path[path.length - 1];
    if (!prev || prev.lat !== coord.lat || prev.lng !== coord.lng) {
      path.push(coord);
    }
  }

  if (path.length < 2) return null;

  const snappedDistances = (data.waypoints ?? []).map((w) =>
    typeof w.distance === 'number' && Number.isFinite(w.distance)
      ? Math.round(w.distance)
      : 0
  );

  // Anchor start pin cleanly to the road start vertex
  const firstStop = rawStops[0];
  if (haversineMeters(firstStop, path[0]) > endpointStitchThresholdMeters) {
    path.unshift(firstStop);
  }

  // Anchor any intermediate off-road peak/landmark pin (e.g. cable-car summit)
  for (let i = 1; i < rawStops.length - 1; i++) {
    const wp = data.waypoints?.[i];
    const snapDist = wp?.distance ?? 0;
    const wpLoc = wp?.location;
    if (
      snapDist > offRoadWaypointThresholdMeters &&
      Array.isArray(wpLoc) &&
      wpLoc.length >= 2
    ) {
      const anchorTarget = { lat: wpLoc[1], lng: wpLoc[0] };
      let bestIdx = 0;
      let bestDist = Infinity;
      for (let j = 0; j < path.length; j++) {
        const d = haversineMeters(path[j], anchorTarget);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = j;
        }
      }
      const nearestRoadPt = path[bestIdx];
      path.splice(bestIdx + 1, 0, rawStops[i], nearestRoadPt);
    }
  }

  // Anchor end pin cleanly to the road end vertex
  const lastStop = rawStops[rawStops.length - 1];
  if (
    haversineMeters(lastStop, path[path.length - 1]) >
    endpointStitchThresholdMeters
  ) {
    path.push(lastStop);
  }

  return {
    path,
    distanceMeters:
      typeof route.distance === 'number' && Number.isFinite(route.distance)
        ? Math.round(route.distance)
        : 0,
    durationSeconds:
      typeof route.duration === 'number' && Number.isFinite(route.duration)
        ? Math.round(route.duration)
        : 0,
    snappedDistances,
    source: 'osrm',
  };
}
