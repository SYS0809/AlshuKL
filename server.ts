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
