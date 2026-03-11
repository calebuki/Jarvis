import express from 'express';
import { exportAdsForReport, listAds } from '../db/repository.js';

const router = express.Router();

router.get('/', (req, res) => {
  const ads = listAds({
    competitorId: req.query.competitorId,
    creativeType: req.query.creativeType,
    startDate: req.query.startDate,
    endDate: req.query.endDate,
    sortBy: req.query.sortBy,
    limit: req.query.limit,
  });

  res.json({ ads });
});

router.get('/export', (req, res) => {
  const csv = exportAdsForReport({
    competitorId: req.query.competitorId,
    creativeType: req.query.creativeType,
    startDate: req.query.startDate,
    endDate: req.query.endDate,
    sortBy: req.query.sortBy,
  });

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="ad-intelligence-report.csv"');
  res.send(csv);
});

export default router;
