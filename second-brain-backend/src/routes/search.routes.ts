import { Router, type Request, type Response } from 'express';
import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { Chunk } from '../models/Chunk.js';
import {
  generateAnswer,
  generateEmbedding,
} from '../services/gemini.service.js';

const router = Router();

const MIN_SCORE = 0.65; // tune this after testing a few real queries

interface SearchBody {
  query?: string;
  userId?: string;
  sourceType?: 'note' | 'url' | 'chat' | "pdf";
  sourceId?: string;
  limit?: number;
}

// POST /api/search
router.post('/', async (req: Request<{}, {}, SearchBody>, res: Response) => {
  try {
    const { query, userId, sourceType, sourceId, limit = 3 } = req.body;

    if (!query || typeof query !== 'string' || !query.trim()) {
      res.status(400).json({ error: 'Search query is required.' });
      return;
    }

    const resolvedUserId = userId?.trim() || env.defaultUserId;

    // 1. Convert the user's question into a 768-dimension vector
    const queryVector = await generateEmbedding(query.trim());

    // 2. Build pre-filter object using the fields indexed in vector_index
    const filter: Record<string, unknown> = {
      userId: resolvedUserId,
    };

    if (sourceType) {
      filter.sourceType = sourceType;
    }

    if (sourceId) {
      if (!mongoose.Types.ObjectId.isValid(sourceId)) {
        res.status(400).json({ error: 'Invalid sourceId format.' });
        return;
      }
      filter.sourceId = new mongoose.Types.ObjectId(sourceId);
    }

    // 3. Run Atlas Vector Search and filter out weak matches
    const results = await Chunk.aggregate([
      {
        $vectorSearch: {
          index: 'vector_index',
          path: 'embedding',
          queryVector,
          numCandidates: Math.max(limit * 10, 50),
          limit,
          filter,
        },
      },
      {
        $project: {
          _id: 1,
          sourceId: 1,
          content: 1,
          sourceType: 1,
          sender: 1,
          url: 1,
          eventDate: 1,
          score: { $meta: 'vectorSearchScore' },
        },
      },
      {
        $match: {
          score: { $gte: MIN_SCORE },
        },
      },
    ]);

    // 4. If nothing cleared MIN_SCORE, skip calling Gemini and return early
    if (results.length === 0) {
      res.status(200).json({
        query: query.trim(),
        answer:
          "I don't have enough information in your saved notes to answer that.",
        count: 0,
        results: [],
      });
      return;
    }

    // 5. Generate a grounded answer using only the retrieved chunks
    const answer = await generateAnswer(query.trim(), results);

    res.status(200).json({
      query: query.trim(),
      answer,
      count: results.length,
      results,
    });
  } catch (error) {
    console.error('Error searching chunks:', error);
    res.status(500).json({ error: 'Failed to perform semantic search.' });
  }
});

export default router;
