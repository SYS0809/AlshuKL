import { useCallback, useEffect, useState } from 'react';
import type { DestinationId } from '../types/trip';
import {
  isQuotaErrorResponse,
  parseGmpWeatherPayload,
  type LiveDestinationWeather,
} from '../utils/weather';

const GMP_ATTRIBUTION_ID = 'gmp_mcp_codeassist_v1_aistudio';

const COORDS: Record<DestinationId, { lat: number; lng: number }> = {
  kl: { lat: 3.1579, lng: 101.7116 },
  genting: { lat: 3.4236, lng: 101.7932 },
  langkawi: { lat: 6.2712, lng: 99.7294 },
};

export interface MalaysiaWeatherState {
  status: 'loading' | 'live' | 'fallback';
  data: Partial<Record<DestinationId, LiveDestinationWeather>>;
  fetchedAt: string | null;
  errorMessage: string | null;
  refresh: () => void;
}

function triggerQuotaBanner() {
  window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
}

export function useMalaysiaWeather(): MalaysiaWeatherState {
  const [status, setStatus] = useState<'loading' | 'live' | 'fallback'>('loading');
  const [data, setData] = useState<Partial<Record<DestinationId, LiveDestinationWeather>>>({});
  const [fetchedAt, setFetchedAt] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadWeather = useCallback(async () => {
    setStatus('loading');
    setErrorMessage(null);

    try {
      const res = await fetch('/api/weather/summary', {
        method: 'GET',
        headers: { Accept: 'application/json' },
      });

      let payload: Record<string, unknown> | null = null;
      try {
        payload = (await res.json()) as Record<string, unknown>;
      } catch {
        payload = null;
      }

      if (isQuotaErrorResponse(res.status, payload)) {
        triggerQuotaBanner();
        setStatus('fallback');
        setErrorMessage('Live weather request limit reached. Showing December climate guide.');
        return;
      }

      if (res.ok && payload && typeof payload.destinations === 'object' && payload.destinations) {
        const destMap = payload.destinations as Record<
          string,
          { current?: unknown; daily?: unknown }
        >;
        const parsed: Partial<Record<DestinationId, LiveDestinationWeather>> = {};
        (['kl', 'genting', 'langkawi'] as const).forEach((destId) => {
          const entry = destMap[destId];
          if (entry && (entry.current || entry.daily)) {
            parsed[destId] = parseGmpWeatherPayload(destId, entry.current, entry.daily);
          }
        });

        if (Object.keys(parsed).length > 0) {
          setData(parsed);
          setFetchedAt(
            typeof payload.fetchedAt === 'string'
              ? payload.fetchedAt
              : new Date().toISOString()
          );
          setStatus('live');
          return;
        }
      }

      // Fallback: if server key wasn't injected but VITE_GOOGLE_MAPS_API_KEY is available client-side
      const clientKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;
      if (clientKey && clientKey !== 'MY_GOOGLE_MAPS_API_KEY') {
        const parsedClient: Partial<Record<DestinationId, LiveDestinationWeather>> = {};
        let clientQuotaHit = false;

        await Promise.all(
          (['kl', 'genting', 'langkawi'] as const).map(async (destId) => {
            const { lat, lng } = COORDS[destId];
            const curUrl = new URL(
              'https://weather.googleapis.com/v1/currentConditions:lookup'
            );
            curUrl.searchParams.set('key', clientKey);
            curUrl.searchParams.set('location.latitude', String(lat));
            curUrl.searchParams.set('location.longitude', String(lng));
            curUrl.searchParams.set('unitsSystem', 'METRIC');

            const dayUrl = new URL(
              'https://weather.googleapis.com/v1/forecast/days:lookup'
            );
            dayUrl.searchParams.set('key', clientKey);
            dayUrl.searchParams.set('location.latitude', String(lat));
            dayUrl.searchParams.set('location.longitude', String(lng));
            dayUrl.searchParams.set('days', '5');
            dayUrl.searchParams.set('pageSize', '5');
            dayUrl.searchParams.set('unitsSystem', 'METRIC');

            const [curRes, dayRes] = await Promise.all([
              fetch(curUrl.toString(), {
                headers: { 'X-Goog-Maps-Solution-ID': GMP_ATTRIBUTION_ID },
              }),
              fetch(dayUrl.toString(), {
                headers: { 'X-Goog-Maps-Solution-ID': GMP_ATTRIBUTION_ID },
              }),
            ]);

            const curJson = await curRes.json().catch(() => null);
            const dayJson = await dayRes.json().catch(() => null);

            if (
              isQuotaErrorResponse(curRes.status, curJson) ||
              isQuotaErrorResponse(dayRes.status, dayJson)
            ) {
              clientQuotaHit = true;
              return;
            }

            if (curRes.ok || dayRes.ok) {
              parsedClient[destId] = parseGmpWeatherPayload(
                destId,
                curRes.ok ? curJson : null,
                dayRes.ok ? dayJson : null
              );
            }
          })
        );

        if (clientQuotaHit) {
          triggerQuotaBanner();
          setStatus('fallback');
          setErrorMessage('Live weather request limit reached. Showing December climate guide.');
          return;
        }

        if (Object.keys(parsedClient).length > 0) {
          setData(parsedClient);
          setFetchedAt(new Date().toISOString());
          setStatus('live');
          return;
        }
      }

      setStatus('fallback');
      setErrorMessage(
        'Live weather feed unavailable right now. Showing expected December temperatures for packing.'
      );
    } catch {
      setStatus('fallback');
      setErrorMessage(
        'Could not reach live weather service. Showing expected December temperatures for packing.'
      );
    }
  }, []);

  useEffect(() => {
    void loadWeather();
  }, [loadWeather]);

  return {
    status,
    data,
    fetchedAt,
    errorMessage,
    refresh: () => {
      void loadWeather();
    },
  };
}
