import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  handleLocationPhotosRequest,
  handleMapsConfigRequest,
  handleRoutePathRequest,
  handleWeatherSummaryRequest,
} from './server/apiHandlers.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 3000);

async function startServer() {
  const app = express();

  app.get('/api/maps/config', (_req, res) => {
    handleMapsConfigRequest(res);
  });

  app.get('/api/location-photos', async (req, res) => {
    await handleLocationPhotosRequest(req, res);
  });

  app.get('/api/route-path', async (req, res) => {
    await handleRoutePathRequest(req, res);
  });

  app.get('/api/weather/summary', async (_req, res) => {
    await handleWeatherSummaryRequest(res);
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
