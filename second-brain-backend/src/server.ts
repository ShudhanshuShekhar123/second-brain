import cors from 'cors';
import express from 'express';
import { connectDB } from './config/db.js';
import { env } from './config/env.js';
import ingestRoutes from './routes/ingest.routes.js';
import searchRoutes from './routes/search.routes.js';
import sourcesRoutes from './routes/sources.routes.js';



const app = express();


app.use(cors());


app.use(express.json({ limit: '5mb' }));

app.use('/api/ingest', ingestRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/sources', sourcesRoutes);




// Health check endpoint
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'second-brain-backend' });
});

// Global error handler
app.use(
  (
    err: Error,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction
  ) => {
    console.error('Unhandled error:', err.message);
    res.status(500).json({ error: err.message || 'Internal server error' });
  }
);

async function startServer() {
  await connectDB();
  app.listen(env.port, () => {
    console.log(`🚀 Server running on http://localhost:${env.port}`);
  });
}



startServer();
