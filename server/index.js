import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

import spreadsheetsRouter from './routes/spreadsheets.js';
import aiRouter from './routes/ai.js';
import reportsRouter from './routes/reports.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/spreadsheets', spreadsheetsRouter);
app.use('/api/ai', aiRouter);
app.use('/api/reports', reportsRouter);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', mode: 'in-memory', timestamp: new Date().toISOString() });
});

// Start server (NO MongoDB needed for prototype!)
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
  console.log(`📦 Mode: In-Memory Storage (Prototype)`);
  console.log(`✅ Ready to accept requests!`);
});

export default app;
