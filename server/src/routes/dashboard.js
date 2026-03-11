import express from 'express';
import {
  getAdTypeBreakdown,
  getCompetitorComparison,
  getCreativeClusters,
  getDashboardSummary,
  getDemographicHeatmap,
  getSyncRuns,
  getTopInsights,
  getTrends,
} from '../db/repository.js';

const router = express.Router();

router.get('/summary', (req, res) => {
  const summary = getDashboardSummary({
    competitorId: req.query.competitorId,
    creativeType: req.query.creativeType,
    startDate: req.query.startDate,
    endDate: req.query.endDate,
  });

  res.json({ summary });
});

router.get('/comparison', (req, res) => {
  const competitors = getCompetitorComparison({
    competitorId: req.query.competitorId,
    creativeType: req.query.creativeType,
    startDate: req.query.startDate,
    endDate: req.query.endDate,
  });

  res.json({ competitors });
});

router.get('/trends', (req, res) => {
  const trends = getTrends({
    lookbackDays: req.query.lookbackDays,
    competitorId: req.query.competitorId,
  });

  res.json({ trends });
});

router.get('/clusters', (req, res) => {
  const clusters = getCreativeClusters({
    competitorId: req.query.competitorId,
    creativeType: req.query.creativeType,
    startDate: req.query.startDate,
    endDate: req.query.endDate,
  });

  res.json({ clusters });
});

router.get('/heatmap', (req, res) => {
  const heatmap = getDemographicHeatmap({
    competitorId: req.query.competitorId,
    creativeType: req.query.creativeType,
  });

  res.json({ heatmap });
});

router.get('/ad-types', (req, res) => {
  const breakdown = getAdTypeBreakdown({
    competitorId: req.query.competitorId,
    creativeType: req.query.creativeType,
    startDate: req.query.startDate,
    endDate: req.query.endDate,
  });

  res.json({ breakdown });
});

router.get('/insights', (_req, res) => {
  const insights = getTopInsights(10);
  res.json({ insights });
});

router.get('/sync-runs', (req, res) => {
  const syncRuns = getSyncRuns(req.query.limit || 20);
  res.json({ syncRuns });
});

export default router;
