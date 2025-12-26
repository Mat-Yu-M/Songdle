const path = require('path');
const fs = require('fs');
const express = require('express');

const app = express();
app.use(express.json());
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
  if (req.method === 'OPTIONS') return res.sendStatus(200);
  next();
});

const dataDir = path.join(__dirname, 'data');
fs.mkdirSync(dataDir, { recursive: true });
const storePath = path.join(dataDir, 'songs.json');

function readStore() {
  try {
    if (!fs.existsSync(storePath)) return [];
    const raw = fs.readFileSync(storePath, 'utf8');
    return JSON.parse(raw || '[]');
  } catch (e) {
    console.error('Failed to read store', e);
    return [];
  }
}

function writeStore(data) {
  fs.writeFileSync(storePath, JSON.stringify(data, null, 2), 'utf8');
}

// Seed from Shortened/manifest.json (if present)
try {
  const manifestPath = path.join(__dirname, '..', 'Shortened', 'manifest.json');
  const list = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, 'utf8')) : [];
  const store = readStore();
  let changed = false;
  if (Array.isArray(list)) {
    for (const f of list) {
      if (!store.find(s => s.filename === f)) {
        const id = store.length ? Math.max(...store.map(s => s.id)) + 1 : 1;
        store.push({ id, filename: f, title: '', artist: '', description: '' });
        changed = true;
      }
    }
  }
  if (changed) writeStore(store);
  console.log('JSON store ready at', storePath);
} catch (e) {
  console.error('Failed to seed manifest:', e);
}

// Routes
app.get('/api/songs', (req, res) => {
  const rows = readStore();
  res.json(rows);
});

app.get('/api/songs/:id', (req, res) => {
  const rows = readStore();
  const row = rows.find(r => String(r.id) === String(req.params.id));
  if (!row) return res.status(404).json({ error: 'not found' });
  res.json(row);
});

app.post('/api/songs', (req, res) => {
  const { filename, title, artist, description } = req.body;
  if (!filename) return res.status(400).json({ error: 'filename required' });
  const rows = readStore();
  if (rows.find(r => r.filename === filename)) return res.status(400).json({ error: 'filename exists' });
  const id = rows.length ? Math.max(...rows.map(r => r.id)) + 1 : 1;
  const obj = { id, filename, title: title || '', artist: artist || '', description: description || '' };
  rows.push(obj);
  writeStore(rows);
  res.json({ id });
});

app.put('/api/songs/:id', (req, res) => {
  const { filename, title, artist, description } = req.body;
  const rows = readStore();
  const idx = rows.findIndex(r => String(r.id) === String(req.params.id));
  if (idx === -1) return res.status(404).json({ error: 'not found' });
  if (filename !== undefined) rows[idx].filename = filename;
  if (title !== undefined) rows[idx].title = title;
  if (artist !== undefined) rows[idx].artist = artist;
  if (description !== undefined) rows[idx].description = description;
  writeStore(rows);
  res.json({ changes: 1 });
});

app.delete('/api/songs/:id', (req, res) => {
  let rows = readStore();
  const before = rows.length;
  rows = rows.filter(r => String(r.id) !== String(req.params.id));
  writeStore(rows);
  res.json({ deleted: before - rows.length });
});

const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`Backend server listening on http://localhost:${port}`));
