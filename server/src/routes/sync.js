import express from 'express';
import { listCompetitors } from '../db/repository.js';
import { syncAllCompetitors, syncCompetitor } from '../services/syncService.js';

const router = express.Router();

router.post('/all', async (req, res) => {
  const forceMock = req.query.forceMock === 'true';
  const result = await syncAllCompetitors({ forceMock });
  res.json(result);
});

router.post('/competitor/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!id) {
    return res.status(400).json({ error: 'Invalid competitor id.' });
  }

  const competitor = listCompetitors().find((item) => item.id === id);
  if (!competitor) {
    return res.status(404).json({ error: 'Competitor not found.' });
  }

  const forceMock = req.query.forceMock === 'true';
  const result = await syncCompetitor(competitor, { forceMock });
  return res.json(result);
});

export default router;
