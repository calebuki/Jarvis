import dayjs from 'dayjs';
import { getDb } from './connection.js';

function nowIso() {
  return dayjs().toISOString();
}

function sanitizeText(value, fallback = '') {
  if (typeof value === 'string' && value.trim()) {
    return value.trim();
  }
  return fallback;
}

function calculatePerformanceScore({ ctr = 0, conversions = 0, engagementTotal = 0, runtimeDays = 0, recurrenceCount = 1 }) {
  const score = ctr * 12 + conversions * 0.08 + engagementTotal * 0.004 + Math.min(runtimeDays, 60) * 0.45 + recurrenceCount * 1.8;
  return Number(Math.min(Math.max(score, 0), 100).toFixed(2));
}

export function listCompetitors() {
  const db = getDb();
  const stmt = db.prepare('SELECT * FROM competitors ORDER BY name ASC');
  return stmt.all();
}

export function getCompetitorById(id) {
  const db = getDb();
  const stmt = db.prepare('SELECT * FROM competitors WHERE id = ?');
  return stmt.get(id);
}

export function createCompetitor(input) {
  const db = getDb();
  const timestamp = nowIso();
  const stmt = db.prepare(`
    INSERT INTO competitors (name, facebook_page_id, industry, created_at, updated_at)
    VALUES (@name, @facebookPageId, @industry, @createdAt, @updatedAt)
  `);

  const result = stmt.run({
    name: sanitizeText(input.name),
    facebookPageId: sanitizeText(input.facebookPageId, null),
    industry: sanitizeText(input.industry, null),
    createdAt: timestamp,
    updatedAt: timestamp,
  });

  return getCompetitorById(result.lastInsertRowid);
}

export function updateCompetitor(id, input) {
  const db = getDb();
  const timestamp = nowIso();
  const stmt = db.prepare(`
    UPDATE competitors
    SET name = @name,
        facebook_page_id = @facebookPageId,
        industry = @industry,
        updated_at = @updatedAt
    WHERE id = @id
  `);

  stmt.run({
    id,
    name: sanitizeText(input.name),
    facebookPageId: sanitizeText(input.facebookPageId, null),
    industry: sanitizeText(input.industry, null),
    updatedAt: timestamp,
  });

  return getCompetitorById(id);
}

export function deleteCompetitor(id) {
  const db = getDb();
  const stmt = db.prepare('DELETE FROM competitors WHERE id = ?');
  stmt.run(id);
}

export function clearInsights() {
  const db = getDb();
  db.prepare('DELETE FROM insights').run();
}

export function replaceInsights(insights) {
  const db = getDb();
  const insert = db.prepare(`
    INSERT INTO insights (competitor_id, insight_type, priority, title, message, recommendation, created_at)
    VALUES (@competitorId, @insightType, @priority, @title, @message, @recommendation, @createdAt)
  `);
  const txn = db.transaction((items) => {
    db.prepare('DELETE FROM insights').run();
    for (const item of items) {
      insert.run({
        competitorId: item.competitorId || null,
        insightType: item.insightType,
        priority: item.priority,
        title: item.title,
        message: item.message,
        recommendation: item.recommendation,
        createdAt: nowIso(),
      });
    }
  });

  txn(insights);
}

function normalizeMetrics(ad, existingRecurrence = 1) {
  const impressions = Math.max(ad.metrics?.impressions ?? 0, 0);
  const clicks = Math.max(ad.metrics?.clicks ?? 0, 0);
  const conversions = Math.max(ad.metrics?.conversions ?? 0, 0);
  const likes = Math.max(ad.metrics?.likes ?? 0, 0);
  const shares = Math.max(ad.metrics?.shares ?? 0, 0);
  const comments = Math.max(ad.metrics?.comments ?? 0, 0);
  const engagementTotal = ad.metrics?.engagementTotal ?? likes + shares + comments;
  const ctr = ad.metrics?.ctr ?? (impressions > 0 ? (clicks / impressions) * 100 : 0);
  const startedAt = ad.startedAt || nowIso();
  const runtimeDays = Math.max(dayjs().diff(dayjs(startedAt), 'day'), 0);

  return {
    impressions,
    clicks,
    ctr: Number(ctr.toFixed(2)),
    conversions,
    likes,
    shares,
    comments,
    engagementTotal,
    performanceScore: calculatePerformanceScore({
      ctr,
      conversions,
      engagementTotal,
      runtimeDays,
      recurrenceCount: existingRecurrence,
    }),
  };
}

export function upsertAdsForCompetitor(competitorId, ads) {
  const db = getDb();
  const timestamp = nowIso();

  const selectAd = db.prepare('SELECT id, recurrence_count, started_at FROM ads WHERE id = ?');
  const upsertAd = db.prepare(`
    INSERT INTO ads (
      id, competitor_id, page_name, creative_type, ad_copy, cta, started_at, stopped_at,
      last_seen_at, is_active, recurrence_count, source, raw_payload, created_at, updated_at
    )
    VALUES (
      @id, @competitorId, @pageName, @creativeType, @adCopy, @cta, @startedAt, @stoppedAt,
      @lastSeenAt, @isActive, @recurrenceCount, @source, @rawPayload, @createdAt, @updatedAt
    )
    ON CONFLICT(id) DO UPDATE SET
      competitor_id = excluded.competitor_id,
      page_name = excluded.page_name,
      creative_type = excluded.creative_type,
      ad_copy = excluded.ad_copy,
      cta = excluded.cta,
      started_at = excluded.started_at,
      stopped_at = excluded.stopped_at,
      last_seen_at = excluded.last_seen_at,
      is_active = excluded.is_active,
      recurrence_count = excluded.recurrence_count,
      source = excluded.source,
      raw_payload = excluded.raw_payload,
      updated_at = excluded.updated_at
  `);

  const upsertMetrics = db.prepare(`
    INSERT INTO ad_metrics (
      ad_id, impressions, clicks, ctr, conversions, likes, shares, comments,
      engagement_total, performance_score, updated_at
    )
    VALUES (
      @adId, @impressions, @clicks, @ctr, @conversions, @likes, @shares, @comments,
      @engagementTotal, @performanceScore, @updatedAt
    )
    ON CONFLICT(ad_id) DO UPDATE SET
      impressions = excluded.impressions,
      clicks = excluded.clicks,
      ctr = excluded.ctr,
      conversions = excluded.conversions,
      likes = excluded.likes,
      shares = excluded.shares,
      comments = excluded.comments,
      engagement_total = excluded.engagement_total,
      performance_score = excluded.performance_score,
      updated_at = excluded.updated_at
  `);

  const upsertDemographic = db.prepare(`
    INSERT INTO ad_demographics (
      ad_id, age_bucket, gender, location, device_type, engagement_index, created_at
    )
    VALUES (
      @adId, @ageBucket, @gender, @location, @deviceType, @engagementIndex, @createdAt
    )
    ON CONFLICT(ad_id, age_bucket, gender, location, device_type) DO UPDATE SET
      engagement_index = excluded.engagement_index,
      created_at = excluded.created_at
  `);

  const txn = db.transaction((items) => {
    for (const ad of items) {
      const existing = selectAd.get(ad.id);
      const recurrenceCount = existing ? existing.recurrence_count + 1 : 1;
      const startedAt = ad.startedAt || existing?.started_at || timestamp;
      const metrics = normalizeMetrics({ ...ad, startedAt }, recurrenceCount);

      upsertAd.run({
        id: ad.id,
        competitorId,
        pageName: sanitizeText(ad.pageName),
        creativeType: sanitizeText(ad.creativeType, 'image'),
        adCopy: sanitizeText(ad.adCopy, ''),
        cta: sanitizeText(ad.cta, 'Learn More'),
        startedAt,
        stoppedAt: ad.stoppedAt || null,
        lastSeenAt: timestamp,
        isActive: ad.isActive === false ? 0 : 1,
        recurrenceCount,
        source: sanitizeText(ad.source, 'facebook_ad_library'),
        rawPayload: JSON.stringify(ad.rawPayload || ad),
        createdAt: timestamp,
        updatedAt: timestamp,
      });

      upsertMetrics.run({
        adId: ad.id,
        ...metrics,
        updatedAt: timestamp,
      });

      for (const demographic of ad.demographics || []) {
        upsertDemographic.run({
          adId: ad.id,
          ageBucket: sanitizeText(demographic.ageBucket, '25-34'),
          gender: sanitizeText(demographic.gender, 'unknown'),
          location: sanitizeText(demographic.location, 'US'),
          deviceType: sanitizeText(demographic.deviceType, 'mobile'),
          engagementIndex: Number(demographic.engagementIndex ?? 0),
          createdAt: timestamp,
        });
      }
    }

    if (items.length) {
      const ids = items.map((ad) => ad.id);
      const placeholders = ids.map(() => '?').join(',');
      db.prepare(`
        UPDATE ads
        SET is_active = 0,
            updated_at = ?
        WHERE competitor_id = ?
          AND id NOT IN (${placeholders})
      `).run(timestamp, competitorId, ...ids);
    } else {
      db.prepare(`
        UPDATE ads
        SET is_active = 0,
            updated_at = ?
        WHERE competitor_id = ?
      `).run(timestamp, competitorId);
    }
  });

  txn(ads);
}

export function logSyncRun({ source, status, message }) {
  const db = getDb();
  db.prepare('INSERT INTO sync_runs (source, status, message, created_at) VALUES (?, ?, ?, ?)').run(source, status, message || '', nowIso());
}

function buildFilters(filters = {}) {
  const clauses = [];
  const params = [];

  if (filters.competitorId) {
    clauses.push('a.competitor_id = ?');
    params.push(Number(filters.competitorId));
  }

  if (filters.creativeType) {
    clauses.push('a.creative_type = ?');
    params.push(filters.creativeType);
  }

  if (filters.startDate) {
    clauses.push('a.last_seen_at >= ?');
    params.push(dayjs(filters.startDate).startOf('day').toISOString());
  }

  if (filters.endDate) {
    clauses.push('a.last_seen_at <= ?');
    params.push(dayjs(filters.endDate).endOf('day').toISOString());
  }

  return {
    where: clauses.length ? `WHERE ${clauses.join(' AND ')}` : '',
    params,
  };
}

export function listAds(filters = {}) {
  const db = getDb();
  const { where, params } = buildFilters(filters);
  const sortMap = {
    performance: 'm.performance_score DESC',
    engagement: 'm.engagement_total DESC',
    newest: 'a.last_seen_at DESC',
    oldest: 'a.last_seen_at ASC',
  };
  const sort = sortMap[filters.sortBy] || sortMap.performance;

  const stmt = db.prepare(`
    SELECT
      a.*,
      c.name AS competitor_name,
      m.impressions,
      m.clicks,
      m.ctr,
      m.conversions,
      m.likes,
      m.shares,
      m.comments,
      m.engagement_total,
      m.performance_score,
      ROUND(julianday('now') - julianday(a.started_at), 1) AS runtime_days
    FROM ads a
    JOIN competitors c ON c.id = a.competitor_id
    LEFT JOIN ad_metrics m ON m.ad_id = a.id
    ${where}
    ORDER BY ${sort}
    LIMIT ?
  `);

  return stmt.all(...params, Number(filters.limit || 200));
}

export function getDashboardSummary(filters = {}) {
  const db = getDb();
  const { where, params } = buildFilters(filters);

  const row = db
    .prepare(`
      SELECT
        COUNT(*) AS total_ads,
        SUM(CASE WHEN a.is_active = 1 THEN 1 ELSE 0 END) AS active_ads,
        COUNT(DISTINCT a.competitor_id) AS competitors_tracked,
        ROUND(AVG(m.performance_score), 2) AS avg_performance,
        ROUND(AVG(m.ctr), 2) AS avg_ctr,
        SUM(m.conversions) AS total_conversions,
        SUM(m.impressions) AS total_impressions
      FROM ads a
      LEFT JOIN ad_metrics m ON m.ad_id = a.id
      ${where}
    `)
    .get(...params);

  return row;
}

export function getCompetitorComparison(filters = {}) {
  const db = getDb();
  const { where, params } = buildFilters(filters);

  const queryWhere = where ? `${where} AND a.is_active = 1` : 'WHERE a.is_active = 1';
  const stmt = db.prepare(`
    SELECT
      c.id,
      c.name,
      COUNT(a.id) AS active_ads,
      ROUND(AVG(m.performance_score), 2) AS avg_performance,
      SUM(m.engagement_total) AS engagement_total
    FROM competitors c
    LEFT JOIN ads a ON a.competitor_id = c.id
    LEFT JOIN ad_metrics m ON m.ad_id = a.id
    ${queryWhere}
    GROUP BY c.id, c.name
    ORDER BY active_ads DESC, avg_performance DESC
  `);

  return stmt.all(...params);
}

export function getTrends({ lookbackDays = 30, competitorId } = {}) {
  const db = getDb();
  const params = [Number(lookbackDays)];
  let competitorClause = '';

  if (competitorId) {
    competitorClause = 'AND a.competitor_id = ?';
    params.push(Number(competitorId));
  }

  const stmt = db.prepare(`
    SELECT
      DATE(a.last_seen_at) AS day,
      COUNT(*) AS ad_volume,
      ROUND(AVG(m.performance_score), 2) AS avg_performance,
      SUM(m.engagement_total) AS engagement_total
    FROM ads a
    LEFT JOIN ad_metrics m ON m.ad_id = a.id
    WHERE DATE(a.last_seen_at) >= DATE('now', '-' || ? || ' days')
      ${competitorClause}
    GROUP BY DATE(a.last_seen_at)
    ORDER BY day ASC
  `);

  return stmt.all(...params);
}

export function getDemographicHeatmap(filters = {}) {
  const db = getDb();

  const clauses = [];
  const params = [];

  if (filters.competitorId) {
    clauses.push('a.competitor_id = ?');
    params.push(Number(filters.competitorId));
  }

  if (filters.creativeType) {
    clauses.push('a.creative_type = ?');
    params.push(filters.creativeType);
  }

  const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';

  const stmt = db.prepare(`
    SELECT
      d.age_bucket,
      d.gender,
      d.location,
      d.device_type,
      ROUND(AVG(d.engagement_index), 3) AS avg_engagement_index
    FROM ad_demographics d
    JOIN ads a ON a.id = d.ad_id
    ${where}
    GROUP BY d.age_bucket, d.gender, d.location, d.device_type
    ORDER BY avg_engagement_index DESC
    LIMIT 60
  `);

  return stmt.all(...params);
}

export function getCreativeClusters(filters = {}) {
  const db = getDb();
  const { where, params } = buildFilters(filters);
  const stmt = db.prepare(`
    SELECT
      a.creative_type,
      CASE
        WHEN LOWER(a.ad_copy) LIKE '%discount%' OR LOWER(a.ad_copy) LIKE '%save%' THEN 'Discount Angle'
        WHEN LOWER(a.ad_copy) LIKE '%free%' OR LOWER(a.ad_copy) LIKE '%trial%' THEN 'Free Offer Angle'
        WHEN LOWER(a.ad_copy) LIKE '%new%' OR LOWER(a.ad_copy) LIKE '%launch%' THEN 'Launch Angle'
        WHEN LOWER(a.ad_copy) LIKE '%problem%' OR LOWER(a.ad_copy) LIKE '%pain%' THEN 'Pain Point Angle'
        ELSE 'General Value Angle'
      END AS messaging_cluster,
      COUNT(*) AS ads_count,
      ROUND(AVG(m.performance_score), 2) AS avg_performance,
      ROUND(AVG(m.ctr), 2) AS avg_ctr
    FROM ads a
    LEFT JOIN ad_metrics m ON m.ad_id = a.id
    ${where}
    GROUP BY a.creative_type, messaging_cluster
    ORDER BY avg_performance DESC
    LIMIT 24
  `);

  return stmt.all(...params);
}

export function getTopInsights(limit = 10) {
  const db = getDb();
  const stmt = db.prepare(`
    SELECT
      i.*,
      c.name AS competitor_name
    FROM insights i
    LEFT JOIN competitors c ON c.id = i.competitor_id
    ORDER BY i.priority ASC, i.created_at DESC
    LIMIT ?
  `);

  return stmt.all(Number(limit));
}

export function getAdTypeBreakdown(filters = {}) {
  const db = getDb();
  const { where, params } = buildFilters(filters);

  const stmt = db.prepare(`
    SELECT
      a.creative_type,
      COUNT(*) AS ads_count,
      ROUND(AVG(m.performance_score), 2) AS avg_performance,
      SUM(m.engagement_total) AS total_engagement
    FROM ads a
    LEFT JOIN ad_metrics m ON m.ad_id = a.id
    ${where}
    GROUP BY a.creative_type
    ORDER BY ads_count DESC
  `);

  return stmt.all(...params);
}

export function getSyncRuns(limit = 30) {
  const db = getDb();
  return db
    .prepare('SELECT * FROM sync_runs ORDER BY created_at DESC LIMIT ?')
    .all(Number(limit));
}

export function exportAdsForReport(filters = {}) {
  const ads = listAds({ ...filters, limit: 10000 });
  const headers = [
    'ad_id',
    'competitor',
    'creative_type',
    'ad_copy',
    'cta',
    'started_at',
    'last_seen_at',
    'runtime_days',
    'ctr',
    'conversions',
    'engagement_total',
    'performance_score',
    'is_active',
  ];

  const escapeValue = (value) => {
    if (value === null || value === undefined) {
      return '';
    }
    const text = String(value).replaceAll('"', '""');
    if (text.includes(',') || text.includes('\n')) {
      return `"${text}"`;
    }
    return text;
  };

  const rows = ads.map((ad) =>
    [
      ad.id,
      ad.competitor_name,
      ad.creative_type,
      ad.ad_copy,
      ad.cta,
      ad.started_at,
      ad.last_seen_at,
      ad.runtime_days,
      ad.ctr,
      ad.conversions,
      ad.engagement_total,
      ad.performance_score,
      ad.is_active,
    ].map(escapeValue)
  );

  return [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
}
