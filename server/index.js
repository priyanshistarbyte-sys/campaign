// Local / single-server runner. Serves the built React app AND the API on one
// port. On Vercel this file is NOT used — the serverless function uses app.js
// directly and Vercel serves the static frontend. See vercel.json.
import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import app from './app.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// ── Serve the built React app (single-service production) ──
const clientDist = path.join(__dirname, '../client/dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    res.sendFile(path.join(clientDist, 'index.html'));
  });
} else {
  console.warn('client/dist not found — run "npm run build" in client/ to serve the frontend from this server.');
}

const PORT = Number(process.env.PORT || 4000);
const HOST = process.env.HOST || '0.0.0.0';
app.listen(PORT, HOST, () => console.log(`Campaign server listening on http://${HOST}:${PORT}`));
