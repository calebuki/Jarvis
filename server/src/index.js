import cors from 'cors';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { config, shouldUseMockData } from './config.js';
import { initDatabase } from './db/schema.js';
import adsRoutes from './routes/ads.js';
import competitorRoutes from './routes/competitors.js';
import dashboardRoutes from './routes/dashboard.js';
import insightRoutes from './routes/insights.js';
import syncRoutes from './routes/sync.js';
import { startMonitor } from './jobs/monitor.js';
import { syncAllCompetitors } from './services/syncService.js';

initDatabase();

const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const clientDistPath = path.resolve(__dirname, '../../client/dist');

app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    mode: shouldUseMockData ? 'mock' : 'facebook_ad_library',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/competitors', competitorRoutes);
app.use('/api/ads', adsRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/insights', insightRoutes);
app.use('/api/sync', syncRoutes);

if (fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) {
      return next();
    }
    return res.sendFile(path.resolve(clientDistPath, 'index.html'));
  });
}

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(config.port, async () => {
  console.log(`[server] listening on http://localhost:${config.port}`);
  startMonitor();

  if (process.env.INITIAL_SYNC !== 'false') {
    try {
      const result = await syncAllCompetitors();
      console.log(`[server] initial sync complete: ${result.syncedAds} ads across ${result.syncedCompetitors} competitors`);
    } catch (error) {
      console.error('[server] initial sync failed', error.message);
    }
  }
});
