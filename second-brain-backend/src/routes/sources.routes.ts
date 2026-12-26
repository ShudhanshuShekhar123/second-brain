import { Router, type Request, type Response } from 'express';
import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { Chunk } from '../models/Chunk.js';
import { Source } from '../models/Source.js';

const router = Router();

// GET /api/sources — list all sources (optionally filter by type or userId)
router.get('/', async (req: Request, res: Response) => {
  try {
    const userId = (req.query.userId as string)?.trim() || env.defaultUserId;
    const type = req.query.type as string | undefined;

    const filter: Record<string, unknown> = { userId };
    if (type && ['note', 'url', 'chat', 'pdf'].includes(type)) {
      filter.type = type;
    }

    const sources = await Source.find(filter)
      .sort({ createdAt: -1 })
      .select('_id type title url sender createdAt')
      .lean();

    res.status(200).json({ count: sources.length, sources });
  } catch (error) {
    console.error('Error fetching sources:', error);
    res.status(500).json({ error: 'Failed to fetch sources.' });
  }
});

// DELETE /api/sources/:id — remove a source and all its chunks
// DELETE /api/sources/:id — remove a source and all its chunks
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const id = req.params.id;

    if (typeof id !== 'string' || !mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({ error: 'Invalid sourceId format.' });
      return;
    }

    const deletedSource = await Source.findByIdAndDelete(id);
    if (!deletedSource) {
      res.status(404).json({ error: 'Source not found.' });
      return;
    }

    const { deletedCount } = await Chunk.deleteMany({ sourceId: id });

    res.status(200).json({
      message: 'Source and associated chunks deleted.',
      sourceId: id,
      chunksDeleted: deletedCount,
    });
  } catch (error) {
    console.error('Error deleting source:', error);
    res.status(500).json({ error: 'Failed to delete source.' });
  }
});

export default router;
