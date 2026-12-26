import type { Request, Response } from 'express';
import { Router } from 'express';

import multer from 'multer';
import { PDFParse } from 'pdf-parse';

import { env } from '../config/env.js';
import { Chunk } from '../models/Chunk.js';
import { Source } from '../models/Source.js';
import { splitTextIntoChunks } from '../services/chunker.service.js';
import { generateEmbedding } from '../services/gemini.service.js';
import { extractArticleFromUrl } from '../services/url.service.js';




const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB limit
});

const router = Router();

interface IngestNoteBody {
    title?: string;
    content?: string;
    userId?: string;
    eventDate?: string;
    url?: string;
}

interface IngestUrlBody {
    url?: string;
    userId?: string;
}

// POST /api/ingest/note
router.post('/note', async (req: Request<{}, {}, IngestNoteBody>, res: Response) => {
    try {
        const { title, content, userId, eventDate } = req.body;

        if (!content || typeof content !== 'string' || !content.trim()) {
            res.status(400).json({ error: 'Note content is required.' });
            return;
        }

        const resolvedUserId = userId?.trim() || env.defaultUserId;
        const resolvedTitle = title?.trim() || 'Untitled Note';
        const resolvedDate = eventDate ? new Date(eventDate) : new Date();

        if (Number.isNaN(resolvedDate.getTime())) {
            res.status(400).json({ error: 'Invalid eventDate format.' });
            return;
        }

        // 1. Split note into chunks
        const textChunks = splitTextIntoChunks(content);
        if (textChunks.length === 0) {
            res.status(400).json({ error: 'Note content is empty after trimming.' });
            return;
        }

        // 2. Create the parent Source document
        const source = await Source.create({
            userId: resolvedUserId,
            type: 'note',
            title: resolvedTitle,
            url: null,
            sender: null,
        });

        // 3. Embed each chunk and prepare child Chunk documents
        const chunkDocs = await Promise.all(
            textChunks.map(async (chunkText) => {
                const embedding = await generateEmbedding(chunkText);
                return {
                    userId: resolvedUserId,
                    sourceId: source._id,
                    content: chunkText,
                    sourceType: 'note' as const,
                    sender: null,
                    url: null,
                    eventDate: resolvedDate,
                    embedding,
                };
            })
        );

        // 4. Bulk insert all chunks into MongoDB
        await Chunk.insertMany(chunkDocs);

        res.status(201).json({
            message: 'Note ingested successfully',
            sourceId: source._id,
            title: source.title,
            chunksCreated: chunkDocs.length,
        });
    } catch (error) {
        console.error('Error ingesting note:', error);
        res.status(500).json({ error: 'Failed to ingest note.' });
    }
});

// POST /api/ingest/url
router.post('/url', async (req: Request<{}, {}, IngestUrlBody>, res: Response) => {
    try {
        const { url, userId } = req.body;

        if (!url || typeof url !== 'string' || !url.trim()) {
            res.status(400).json({ error: 'A valid URL string is required.' });
            return;
        }

        // 1. Validate & normalize the URL
        let parsedUrl: URL;
        try {
            parsedUrl = new URL(url.trim());
            parsedUrl.hash = ''; // ignore #section fragments
        } catch {
            res.status(400).json({ error: 'Invalid URL provided.' });
            return;
        }

        if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
            res.status(400).json({ error: 'Only http and https URLs are supported.' });
            return;
        }

        const finalUrl = parsedUrl.toString();
        const resolvedUserId = userId?.trim() || env.defaultUserId;

        // 2. Check if this URL has already been ingested
        const existingSource = await Source.findOne({
            userId: resolvedUserId,
            type: 'url',
            url: finalUrl,
        });

        if (existingSource) {
            res.status(409).json({
                error: 'This URL has already been ingested.',
                sourceId: existingSource._id,
            });
            return;
        }

        // 3. Extract readable content from the URL
        const { title, content } = await extractArticleFromUrl(finalUrl);

        // 4. Split extracted text into chunks
        const textChunks = splitTextIntoChunks(content);
        if (textChunks.length === 0) {
            res.status(400).json({ error: 'No readable chunks could be created from this URL.' });
            return;
        }

        // 5. Create the parent Source document
        const source = await Source.create({
            userId: resolvedUserId,
            type: 'url',
            title,
            url: finalUrl,
            sender: null,
        });

        // 6. Embed each chunk and prepare child Chunk documents
        const eventDate = new Date();
        const chunkDocs = await Promise.all(
            textChunks.map(async (chunkText) => {
                const embedding = await generateEmbedding(chunkText);
                return {
                    userId: resolvedUserId,
                    sourceId: source._id,
                    content: chunkText,
                    sourceType: 'url' as const,
                    sender: null,
                    url: finalUrl,
                    eventDate,
                    embedding,
                };
            })
        );

        // 7. Bulk insert all chunks into MongoDB
        await Chunk.insertMany(chunkDocs);

        res.status(201).json({
            message: 'URL ingested successfully',
            sourceId: source._id,
            title: source.title,
            chunksCreated: chunkDocs.length,
        });
    } catch (error) {
        console.error('Error ingesting URL:', error);
        res.status(500).json({
            error: error instanceof Error ? error.message : 'Failed to ingest URL.',
        });
    }
});



router.post('/pdf', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      res.status(400).json({ error: 'No PDF file uploaded' });
      return;
    }

    if (req.file.mimetype !== 'application/pdf') {
      res.status(400).json({ error: 'Only PDF files are allowed' });
      return;
    }

    const parser = new PDFParse({ data: req.file.buffer });
    const pdfData = await parser.getText();
    await parser.destroy();

    const text = (pdfData.text ?? pdfData.pages.map((p) => p.text).join('\n')).trim();

    if (!text) {
      res.status(400).json({
        error: 'Could not extract text (this PDF might be scanned/image-only)',
      });
      return;
    }

    // 1. Split extracted PDF text into overlapping chunks
    const textChunks = splitTextIntoChunks(text, {
      chunkSize: 800,
      overlap: 150,
    });

    // 2. Create the parent Source record in MongoDB
    const source = await Source.create({
      type: 'pdf',
      title: req.body.title || req.file.originalname,
      url: null,
      sender: null,
    });

    // 3. Generate embeddings for each chunk and prepare documents
    const chunkDocs = await Promise.all(
      textChunks.map(async (chunkText) => {
        const embedding = await generateEmbedding(chunkText);
        return {
          userId: source.userId,
          sourceId: source._id,
          content: chunkText,
          sourceType: 'pdf',
          sender: null,
          url: null,
          eventDate: new Date(),
          embedding,
        };
      })
    );

    // 4. Bulk insert all chunks into MongoDB
    await Chunk.insertMany(chunkDocs);

    res.status(201).json({
      message: 'PDF ingested successfully!',
      sourceId: source._id,
      filename: req.file.originalname,
      pages: pdfData.total ?? pdfData.pages.length,
      chunksCreated: chunkDocs.length,
    });
  } catch (error) {
    console.error('PDF ingest error:', error);
    res.status(500).json({ error: 'Failed to ingest PDF' });
  }
});


export default router;

