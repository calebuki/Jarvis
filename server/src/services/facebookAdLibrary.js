import dayjs from 'dayjs';
import { config } from '../config.js';
import { rangeFromHash } from '../utils/hash.js';

const CREATIVE_TYPES = ['image', 'video', 'carousel'];
const AGE_BUCKETS = ['18-24', '25-34', '35-44', '45-54'];
const GENDERS = ['female', 'male'];
const DEVICE_TYPES = ['mobile', 'desktop'];

function pickCreativeType(record) {
  const bodyText = [
    ...(record.ad_creative_bodies || []),
    ...(record.ad_creative_link_titles || []),
    ...(record.ad_creative_link_captions || []),
  ]
    .join(' ')
    .toLowerCase();

  if (bodyText.includes('video') || bodyText.includes('watch')) {
    return 'video';
  }

  if (bodyText.includes('slide') || bodyText.includes('collection') || bodyText.includes('gallery')) {
    return 'carousel';
  }

  const hashType = Math.floor(rangeFromHash(record.id || 'creative', 0, CREATIVE_TYPES.length));
  return CREATIVE_TYPES[Math.min(hashType, CREATIVE_TYPES.length - 1)];
}

function synthesizeMetrics(record) {
  const seed = record.id || record.page_name || 'fallback';
  const impressions = Math.floor(rangeFromHash(`${seed}:impressions`, 2000, 80000));
  const ctr = Number(rangeFromHash(`${seed}:ctr`, 0.8, 4.7).toFixed(2));
  const clicks = Math.floor((impressions * ctr) / 100);
  const conversions = Math.floor(rangeFromHash(`${seed}:conversions`, clicks * 0.008, clicks * 0.08));
  const likes = Math.floor(rangeFromHash(`${seed}:likes`, 100, 5000));
  const shares = Math.floor(rangeFromHash(`${seed}:shares`, 20, 900));
  const comments = Math.floor(rangeFromHash(`${seed}:comments`, 10, 700));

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

function synthesizeDemographics(record) {
  const output = [];
  for (const ageBucket of AGE_BUCKETS) {
    for (const gender of GENDERS) {
      for (const deviceType of DEVICE_TYPES) {
        output.push({
          ageBucket,
          gender,
          location: 'US',
          deviceType,
          engagementIndex: Number(rangeFromHash(`${record.id}:${ageBucket}:${gender}:${deviceType}`, 0.1, 1).toFixed(3)),
        });
      }
    }
  }

  return output;
}

function normalizeRecord(record, competitorName) {
  const body = record.ad_creative_bodies?.[0] || record.ad_creative_link_titles?.[0] || '';
  const caption = record.ad_creative_link_captions?.[0] || '';
  const cta = caption || (body.toLowerCase().includes('try') ? 'Try Now' : 'Learn More');

  return {
    id: String(record.id),
    pageName: record.page_name || competitorName,
    creativeType: pickCreativeType(record),
    adCopy: body,
    cta,
    startedAt: record.ad_delivery_start_time || record.ad_creation_time || dayjs().subtract(3, 'day').toISOString(),
    stoppedAt: record.ad_delivery_stop_time || null,
    isActive: !record.ad_delivery_stop_time,
    source: 'facebook_ad_library',
    metrics: synthesizeMetrics(record),
    demographics: synthesizeDemographics(record),
    rawPayload: record,
  };
}

async function fetchPage(url) {
  const response = await fetch(url);
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Facebook API request failed (${response.status}): ${text}`);
  }

  return response.json();
}

export async function fetchAdsFromFacebook(competitor, { limit = 50 } = {}) {
  if (!config.facebook.accessToken) {
    throw new Error('FB_ACCESS_TOKEN not configured.');
  }

  const endpoint = `https://graph.facebook.com/${config.facebook.apiVersion}/ads_archive`;
  const params = new URLSearchParams({
    access_token: config.facebook.accessToken,
    ad_reached_countries: `["${config.facebook.reachedCountries}"]`,
    ad_type: config.facebook.adType,
    fields: config.facebook.defaultFields,
    limit: String(limit),
  });

  if (competitor.facebook_page_id) {
    params.set('search_page_ids', `["${competitor.facebook_page_id}"]`);
  } else {
    params.set('search_terms', competitor.name);
  }

  const firstPage = await fetchPage(`${endpoint}?${params.toString()}`);
  let data = firstPage.data || [];

  if (firstPage.paging?.next && data.length < limit) {
    try {
      const secondPage = await fetchPage(firstPage.paging.next);
      data = data.concat(secondPage.data || []);
    } catch {
      // Non-critical fallback: keep first page only.
    }
  }

  return data.slice(0, limit).map((record) => normalizeRecord(record, competitor.name));
}
