import express from 'express';
import { getTopInsights } from '../db/repository.js';
import { generateInsights } from '../services/insightEngine.js';

const router = express.Router();

router.get('/', (req, res) => {
  const insights = getTopInsights(req.query.limit || 10);
  res.json({ insights });
});

router.post('/regenerate', (_req, res) => {
  const insights = generateInsights();
  res.json({ insights });
});

export default router;
