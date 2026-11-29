import { useEffect, useState } from 'react';

interface MapsKeyState {
  apiKey: string | null;
  status: 'loading' | 'ready' | 'missing';
}

export function useMapsApiKey(): MapsKeyState {
  const rawEnvKey = (
    import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined
  )?.trim();
  const envKey =
    rawEnvKey && rawEnvKey !== 'MY_GOOGLE_MAPS_API_KEY' ? rawEnvKey : undefined;

  const [state, setState] = useState<MapsKeyState>(() =>
    envKey
      ? { apiKey: envKey, status: 'ready' }
      : { apiKey: null, status: 'loading' }
  );

  useEffect(() => {
    if (envKey) return;

    let cancelled = false;
    fetch('/api/maps/config', { cache: 'no-store' })
      .then(async (res) => {
        if (!res.ok) throw new Error('Maps config unavailable');
        return (await res.json()) as { apiKey?: string };
      })
      .then((payload) => {
        if (cancelled) return;
        const key = payload.apiKey?.trim() || '';
        if (key) {
          setState({ apiKey: key, status: 'ready' });
        } else {
          setState({ apiKey: null, status: 'missing' });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setState({ apiKey: null, status: 'missing' });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [envKey]);

  return state;
}
