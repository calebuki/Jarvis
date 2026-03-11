import express from 'express';
import { z } from 'zod';
import {
  createCompetitor,
  deleteCompetitor,
  getCompetitorById,
  listCompetitors,
  updateCompetitor,
} from '../db/repository.js';

const router = express.Router();

const competitorSchema = z.object({
  name: z.string().min(2),
  facebookPageId: z.string().min(1).optional().or(z.literal('')),
  industry: z.string().min(2).optional().or(z.literal('')),
});

router.get('/', (_req, res) => {
  const competitors = listCompetitors();
  res.json({ competitors });
});

router.post('/', (req, res) => {
  const parsed = competitorSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }

  try {
    const competitor = createCompetitor(parsed.data);
    return res.status(201).json({ competitor });
  } catch (error) {
    return res.status(409).json({ error: error.message });
  }
});

router.put('/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!id) {
    return res.status(400).json({ error: 'Invalid competitor id.' });
  }

  const parsed = competitorSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }

  const existing = getCompetitorById(id);
  if (!existing) {
    return res.status(404).json({ error: 'Competitor not found.' });
  }

  try {
    const competitor = updateCompetitor(id, parsed.data);
    return res.json({ competitor });
  } catch (error) {
    return res.status(409).json({ error: error.message });
  }
});

router.delete('/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!id) {
    return res.status(400).json({ error: 'Invalid competitor id.' });
  }

  const existing = getCompetitorById(id);
  if (!existing) {
    return res.status(404).json({ error: 'Competitor not found.' });
  }

  deleteCompetitor(id);
  return res.status(204).send();
});

export default router;
