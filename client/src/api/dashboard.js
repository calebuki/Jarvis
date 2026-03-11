import api from './http';

function toQuery(filters = {}) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      params.set(key, value);
    }
  });
  return params.toString();
}

export async function fetchDashboard(filters) {
  const query = toQuery(filters);
  const [summary, comparison, trends, clusters, heatmap, adTypes, insights, ads, syncRuns] = await Promise.all([
    api.get(`/dashboard/summary?${query}`),
    api.get(`/dashboard/comparison?${query}`),
    api.get(`/dashboard/trends?${toQuery({ lookbackDays: filters.lookbackDays, competitorId: filters.competitorId })}`),
    api.get(`/dashboard/clusters?${query}`),
    api.get(`/dashboard/heatmap?${query}`),
    api.get(`/dashboard/ad-types?${query}`),
    api.get('/dashboard/insights'),
    api.get(`/ads?${toQuery({ ...filters, limit: 200, sortBy: filters.sortBy })}`),
    api.get('/dashboard/sync-runs?limit=10'),
  ]);

  return {
    summary: summary.data.summary,
    comparison: comparison.data.competitors,
    trends: trends.data.trends,
    clusters: clusters.data.clusters,
    heatmap: heatmap.data.heatmap,
    adTypes: adTypes.data.breakdown,
    insights: insights.data.insights,
    ads: ads.data.ads,
    syncRuns: syncRuns.data.syncRuns,
  };
}

export async function fetchCompetitors() {
  const response = await api.get('/competitors');
  return response.data.competitors;
}

export async function createCompetitor(payload) {
  const response = await api.post('/competitors', payload);
  return response.data.competitor;
}

export async function runSyncAll() {
  const response = await api.post('/sync/all');
  return response.data;
}

export async function regenerateInsights() {
  const response = await api.post('/insights/regenerate');
  return response.data.insights;
}

export function reportExportUrl(filters) {
  const query = toQuery(filters);
  const base = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8787/api';
  return `${base}/ads/export?${query}`;
}
