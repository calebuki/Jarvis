import {
  getAdTypeBreakdown,
  getCompetitorComparison,
  getCreativeClusters,
  getDemographicHeatmap,
  getTopInsights,
  listAds,
  replaceInsights,
} from '../db/repository.js';

function insight(priority, title, message, recommendation, insightType, competitorId = null) {
  return {
    priority,
    title,
    message,
    recommendation,
    insightType,
    competitorId,
  };
}

export function generateInsights() {
  const insights = [];
  const adBreakdown = getAdTypeBreakdown();
  const competitors = getCompetitorComparison();
  const clusters = getCreativeClusters();
  const heatmap = getDemographicHeatmap();
  const topAds = listAds({ sortBy: 'performance', limit: 5 });

  if (competitors.length) {
    const leader = competitors[0];
    insights.push(
      insight(
        1,
        `${leader.name} is winning active share-of-voice`,
        `${leader.name} currently runs ${leader.active_ads} active ads with an average performance score of ${leader.avg_performance || 0}.`,
        `Deploy 2-3 net-new creatives this week to close visibility gap while mirroring top-performing formats.`,
        'competitor_dominance',
        leader.id
      )
    );
  }

  const video = adBreakdown.find((item) => item.creative_type === 'video');
  const image = adBreakdown.find((item) => item.creative_type === 'image');
  if (video && image && video.avg_performance - image.avg_performance >= 6) {
    insights.push(
      insight(
        1,
        'Video formats outperform static creatives',
        `Video ads average ${video.avg_performance} vs ${image.avg_performance} for image ads in the current competitor set.`,
        'Test 15-second narrative videos with a single hook + CTA in the first 3 seconds.',
        'creative_format_shift'
      )
    );
  }

  const topCluster = clusters[0];
  if (topCluster) {
    insights.push(
      insight(
        2,
        `Top messaging cluster: ${topCluster.messaging_cluster}`,
        `${topCluster.creative_type} creatives in this cluster average ${topCluster.avg_performance} performance and ${topCluster.avg_ctr}% CTR.`,
        `Create one ${topCluster.creative_type} variant using this angle and rotate CTA language for A/B validation.`,
        'creative_cluster'
      )
    );
  }

  if (heatmap.length) {
    const topSegment = heatmap[0];
    insights.push(
      insight(
        2,
        `High-response segment: ${topSegment.age_bucket} ${topSegment.gender} on ${topSegment.device_type}`,
        `This segment leads with engagement index ${topSegment.avg_engagement_index}.`,
        `Increase bid emphasis for ${topSegment.device_type} users in ${topSegment.age_bucket}, and tailor copy with direct benefit-led hooks.`,
        'demographic_targeting'
      )
    );
  }

  if (topAds.length) {
    const leadingAd = topAds[0];
    insights.push(
      insight(
        3,
        `Reference ${leadingAd.competitor_name}'s ${leadingAd.creative_type} execution`,
        `Top ad score is ${leadingAd.performance_score} with CTR ${leadingAd.ctr}% and ${leadingAd.runtime_days} days runtime.`,
        `Launch a variation with similar pacing and structure, then test two CTAs against the baseline.`,
        'creative_benchmark',
        leadingAd.competitor_id
      )
    );
  }

  replaceInsights(insights.slice(0, 10));
  return getTopInsights(10);
}
