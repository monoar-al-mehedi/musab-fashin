import { Router } from 'express';
import { readFileSync, writeFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { authMiddleware, adminMiddleware } from '../middleware/auth.js';

const router = Router();
const __dirname = dirname(fileURLToPath(import.meta.url));
const dataPath = join(__dirname, '../data/homeBanner.json');

function readBannerData() {
  const raw = readFileSync(dataPath, 'utf-8');
  return JSON.parse(raw);
}

router.get('/banner', (_req, res) => {
  try {
    const data = readBannerData();
    res.json(data);
  } catch {
    res.status(500).json({ error: 'Failed to load banner data' });
  }
});

router.put('/banner', authMiddleware, adminMiddleware, (req, res) => {
  try {
    writeFileSync(dataPath, JSON.stringify(req.body, null, 2));
    res.json({ success: true, message: 'Banner updated successfully' });
  } catch {
    res.status(500).json({ error: 'Failed to update banner data' });
  }
});

export default router;
