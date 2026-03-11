import { shouldUseMockData } from '../config.js';
import { listCompetitors, logSyncRun, upsertAdsForCompetitor } from '../db/repository.js';
import { fetchAdsFromFacebook } from './facebookAdLibrary.js';
import { generateInsights } from './insightEngine.js';
import { generateMockAds } from './mockDataProvider.js';

async function loadAdsForCompetitor(competitor, { forceMock = false } = {}) {
  if (forceMock || shouldUseMockData) {
    return generateMockAds(competitor);
  }

  try {
    return await fetchAdsFromFacebook(competitor, { limit: 50 });
  } catch (error) {
    logSyncRun({
      source: 'facebook_ad_library',
      status: 'warning',
      message: `Falling back to mock for ${competitor.name}: ${error.message}`,
    });
    return generateMockAds(competitor);
  }
}

export async function syncCompetitor(competitor, options = {}) {
  const ads = await loadAdsForCompetitor(competitor, options);
  upsertAdsForCompetitor(competitor.id, ads);

  logSyncRun({
    source: shouldUseMockData ? 'mock_generator' : 'facebook_ad_library',
    status: 'success',
    message: `Synced ${ads.length} ads for ${competitor.name}`,
  });

  return {
    competitorId: competitor.id,
    competitor: competitor.name,
    syncedAds: ads.length,
  };
}

export async function syncAllCompetitors(options = {}) {
  const competitors = listCompetitors();

  if (!competitors.length) {
    logSyncRun({
      source: 'sync_service',
      status: 'warning',
      message: 'No competitors configured yet.',
    });
    return {
      syncedCompetitors: 0,
      syncedAds: 0,
      insights: [],
      results: [],
    };
  }

  const results = [];
  let syncedAds = 0;

  for (const competitor of competitors) {
    const result = await syncCompetitor(competitor, options);
    results.push(result);
    syncedAds += result.syncedAds;
  }

  const insights = generateInsights();

  return {
    syncedCompetitors: results.length,
    syncedAds,
    insights,
    results,
  };
}
