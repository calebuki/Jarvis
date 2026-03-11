import dayjs from 'dayjs';
import { rangeFromHash } from '../utils/hash.js';

const creativeTemplates = [
  {
    creativeType: 'video',
    messages: ['Watch how teams cut onboarding time by 43%.', 'Try this 15-second walkthrough and simplify your workflow.'],
  },
  {
    creativeType: 'image',
    messages: ['Start your free trial and reduce CAC this week.', 'Save 20% with our spring launch bundle.'],
  },
  {
    creativeType: 'carousel',
    messages: ['Swipe through 5 customer wins from this month.', 'See before-and-after growth snapshots in one ad.'],
  },
];

const ageBuckets = ['18-24', '25-34', '35-44', '45-54'];
const genders = ['female', 'male'];
const deviceTypes = ['mobile', 'desktop'];
const locations = ['US', 'CA', 'GB'];

function buildDemographics(adId) {
  const rows = [];
  for (const ageBucket of ageBuckets) {
    for (const gender of genders) {
      for (const deviceType of deviceTypes) {
        const location = locations[Math.floor(rangeFromHash(`${adId}:${ageBucket}:${gender}:location`, 0, locations.length))] || 'US';
        rows.push({
          ageBucket,
          gender,
          location,
          deviceType,
          engagementIndex: Number(rangeFromHash(`${adId}:${ageBucket}:${gender}:${deviceType}`, 0.1, 1).toFixed(3)),
        });
      }
    }
  }
  return rows;
}

function buildMetrics(adId) {
  const impressions = Math.floor(rangeFromHash(`${adId}:impressions`, 800, 90000));
  const ctr = Number(rangeFromHash(`${adId}:ctr`, 0.65, 5.5).toFixed(2));
  const clicks = Math.floor((impressions * ctr) / 100);
  const conversions = Math.floor(rangeFromHash(`${adId}:conversions`, Math.max(1, clicks * 0.008), Math.max(4, clicks * 0.06)));
  const likes = Math.floor(rangeFromHash(`${adId}:likes`, 60, 8000));
  const shares = Math.floor(rangeFromHash(`${adId}:shares`, 8, 1200));
  const comments = Math.floor(rangeFromHash(`${adId}:comments`, 6, 900));

  return {
    impressions,
    clicks,
    ctr,
    conversions,
    likes,
    shares,
    comments,
    engagementTotal: likes + shares + comments,
  };
}

export function generateMockAds(competitor, count = 18) {
  const ads = [];

  for (let i = 0; i < count; i += 1) {
    const template = creativeTemplates[Math.floor(rangeFromHash(`${competitor.id}:${i}:template`, 0, creativeTemplates.length))];
    const messageIndex = Math.floor(rangeFromHash(`${competitor.id}:${i}:message`, 0, template.messages.length));
    const message = template.messages[messageIndex];
    const adId = `mock-${competitor.id}-${i + 1}`;
    const startOffset = Math.floor(rangeFromHash(`${adId}:start-offset`, 1, 45));
    const isActive = rangeFromHash(`${adId}:active`, 0, 1) > 0.2;

    ads.push({
      id: adId,
      pageName: competitor.name,
      creativeType: template.creativeType,
      adCopy: message,
      cta: template.creativeType === 'video' ? 'Watch More' : 'Learn More',
      startedAt: dayjs().subtract(startOffset, 'day').toISOString(),
      stoppedAt: isActive ? null : dayjs().subtract(startOffset - 1, 'day').toISOString(),
      isActive,
      metrics: buildMetrics(adId),
      demographics: buildDemographics(adId),
      source: 'mock_generator',
      rawPayload: {
        mock: true,
        generatorVersion: '1.0.0',
      },
    });
  }

  return ads;
}
