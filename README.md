# Jarvis Market Intelligence Platform

A full-stack market intelligence dashboard for competitor Facebook ad monitoring, creative clustering, and recommendation generation.

## What this MVP includes

- **Ad spy ingestion pipeline** with Facebook Ad Library integration and deterministic mock fallback.
- **Competitor monitoring** (add/list/update/delete competitors to track).
- **Creative intelligence**:
  - ad categorization by format and messaging angle
  - run-time and recurrence tracking
  - performance scoring from CTR, engagement, conversions, and run duration
- **Demographic context** (age, gender, location, device engagement index).
- **Insight engine** generating actionable strategy recommendations.
- **Sleek liquid-glass dashboard** with trend, comparison, heatmap, and cluster visualizations.
- **Filtering/sorting and CSV export** for reporting.

## Stack

- **Frontend:** React + Vite + TailwindCSS + Chart.js
- **Backend:** Node.js + Express + SQLite (`better-sqlite3`)
- **Data source:** Facebook Ad Library API (`/ads_archive`) with graceful mock fallback

## Quick start

```bash
npm install
cp .env.example .env
npm run seed
npm run dev
```

- Frontend: [http://localhost:5173](http://localhost:5173)
- API: [http://localhost:8787/api](http://localhost:8787/api)

## Environment notes

- If `FB_ACCESS_TOKEN` is not set, the app runs in **mock mode** and still provides full analytics flows.
- Once you supply a valid token, sync jobs query Facebook Ad Library first and fallback to mock data only on API failure.

## API overview

- `GET /api/health`
- `GET/POST/PUT/DELETE /api/competitors`
- `GET /api/ads`
- `GET /api/ads/export`
- `GET /api/dashboard/summary`
- `GET /api/dashboard/comparison`
- `GET /api/dashboard/trends`
- `GET /api/dashboard/clusters`
- `GET /api/dashboard/heatmap`
- `GET /api/dashboard/ad-types`
- `GET /api/dashboard/insights`
- `GET /api/dashboard/sync-runs`
- `POST /api/sync/all`
- `POST /api/sync/competitor/:id`
- `GET /api/insights`
- `POST /api/insights/regenerate`

## Data model (SQLite)

- `competitors`
- `ads`
- `ad_metrics`
- `ad_demographics`
- `insights`
- `sync_runs`

## Future expansion hooks already prepared

- Gmail support ticket triage integration point (OAuth + read/categorize/reply flow)
- Alerts/notifications for new campaign launches and creative breakout performance
- ML forecasting for ad performance and audience response modeling
