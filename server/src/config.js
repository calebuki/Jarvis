import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');
const dataDir = path.resolve(projectRoot, 'data');

export const config = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number.parseInt(process.env.PORT || '8787', 10),
  dbPath: process.env.DB_PATH || path.resolve(dataDir, 'jarvis.sqlite'),
  pollIntervalMs: Number.parseInt(process.env.POLL_INTERVAL_MS || `${15 * 60 * 1000}`, 10),
  facebook: {
    apiVersion: process.env.FB_API_VERSION || 'v22.0',
    accessToken: process.env.FB_ACCESS_TOKEN || '',
    reachedCountries: process.env.FB_REACHED_COUNTRIES || 'US',
    adType: process.env.FB_AD_TYPE || 'ALL',
    defaultFields:
      process.env.FB_FIELDS ||
      [
        'id',
        'page_name',
        'ad_creation_time',
        'ad_delivery_start_time',
        'ad_delivery_stop_time',
        'ad_snapshot_url',
        'ad_creative_bodies',
        'ad_creative_link_captions',
        'ad_creative_link_titles',
        'publisher_platforms',
        'languages',
      ].join(','),
  },
};

export const shouldUseMockData = !config.facebook.accessToken;
