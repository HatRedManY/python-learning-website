import express from 'express';
import { promises as fs } from 'node:fs';
import path from 'node:path';

export function createApp({ dataDir }) {
  const dataFile = path.join(dataDir, 'progress.json');
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  async function readProgress() {
    try {
      const raw = await fs.readFile(dataFile, 'utf-8');
      return JSON.parse(raw);
    } catch (e) {
      if (e.code === 'ENOENT') return {};
      throw e;
    }
  }

  app.get('/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/progress', async (_req, res) => {
    try {
      const data = await readProgress();
      res.json(data);
    } catch (err) {
      res.status(500).json({ error: String(err) });
    }
  });

  return app;
}