import { getDb } from './connection.js';

export function initDatabase() {
  const db = getDb();

  db.exec(`
    CREATE TABLE IF NOT EXISTS competitors (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      facebook_page_id TEXT,
      industry TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS ads (
      id TEXT PRIMARY KEY,
      competitor_id INTEGER NOT NULL,
      page_name TEXT,
      creative_type TEXT NOT NULL,
      ad_copy TEXT,
      cta TEXT,
      started_at TEXT,
      stopped_at TEXT,
      last_seen_at TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      recurrence_count INTEGER NOT NULL DEFAULT 1,
      source TEXT NOT NULL DEFAULT 'facebook_ad_library',
      raw_payload TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (competitor_id) REFERENCES competitors(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS ad_metrics (
      ad_id TEXT PRIMARY KEY,
      impressions INTEGER,
      clicks INTEGER,
      ctr REAL,
      conversions INTEGER,
      likes INTEGER,
      shares INTEGER,
      comments INTEGER,
      engagement_total INTEGER,
      performance_score REAL,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (ad_id) REFERENCES ads(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS ad_demographics (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ad_id TEXT NOT NULL,
      age_bucket TEXT NOT NULL,
      gender TEXT NOT NULL,
      location TEXT NOT NULL,
      device_type TEXT NOT NULL,
      engagement_index REAL NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (ad_id) REFERENCES ads(id) ON DELETE CASCADE,
      UNIQUE(ad_id, age_bucket, gender, location, device_type)
    );

    CREATE TABLE IF NOT EXISTS insights (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      competitor_id INTEGER,
      insight_type TEXT NOT NULL,
      priority INTEGER NOT NULL,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      recommendation TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (competitor_id) REFERENCES competitors(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS sync_runs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      source TEXT NOT NULL,
      status TEXT NOT NULL,
      message TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE INDEX IF NOT EXISTS idx_ads_competitor ON ads (competitor_id);
    CREATE INDEX IF NOT EXISTS idx_ads_last_seen ON ads (last_seen_at);
    CREATE INDEX IF NOT EXISTS idx_ads_creative_type ON ads (creative_type);
    CREATE INDEX IF NOT EXISTS idx_metrics_score ON ad_metrics (performance_score);
    CREATE INDEX IF NOT EXISTS idx_demographics_ad ON ad_demographics (ad_id);
  `);
}
