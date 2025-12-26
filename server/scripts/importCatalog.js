const fs = require('fs');
const path = require('path');

// Usage:
// node server/scripts/importCatalog.js path/to/catalog.json
// If no path provided, looks for server/data/catalog.json

const inputArg = process.argv[2];
const inputPath = inputArg ? path.resolve(process.cwd(), inputArg) : path.join(__dirname, '..', 'data', 'catalog.json');
const songsPath = path.join(__dirname, '..', 'data', 'songs.json');

function readJson(p) {
  if (!fs.existsSync(p)) return null;
  try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch (e) { console.error('Failed to parse', p, e); process.exit(2); }
}

function writeJson(p, obj) {
  fs.writeFileSync(p, JSON.stringify(obj, null, 2), 'utf8');
}

const catalog = readJson(inputPath);
if (!catalog || !catalog.tracks) {
  console.error('No catalog found or missing `tracks` object at', inputPath);
  process.exit(1);
}

const rows = readJson(songsPath) || [];
let nextId = rows.length ? Math.max(...rows.map(r => r.id || 0)) + 1 : 1;
const added = [];

for (const [key, t] of Object.entries(catalog.tracks)) {
  const filename = (t.context && t.context.source) || key;
  if (!filename) continue;
  if (rows.find(r => r.filename === filename)) continue; // skip existing filename
  const obj = {
    id: nextId++,
    filename,
    title: t.title || '',
    artist: t.artist || '',
    type: t.context?.type || '',
    release_year: t.context?.release_year || '',
    description: t.description || ''
  };
  rows.push(obj);
  added.push(obj);
}

if (added.length) {
  writeJson(songsPath, rows);
}

console.log(`Imported ${added.length} tracks into ${songsPath}`);
if (added.length) console.log('Added IDs:', added.map(a => a.id).join(', '));

// New catalog structure
const newCatalog = {
  metadata: { version: "1.0.4", total_tracks: added.length, last_updated: new Date().toISOString().split('T')[0] },
  tracks: {}
};

for (const track of added) {
  newCatalog.tracks[`tg-${String(track.id).padStart(3, '0')}`] = {
    id: `tg-${String(track.id).padStart(3, '0')}`,
    title: track.title,
    artist: track.artist,
    context: { source: track.filename, type: "Opening", release_year: new Date().getFullYear() },
    tags: ["rock", "japanese", "seinen"]
  };
}

const newCatalogPath = path.join(__dirname, '..', 'data', 'newCatalog.json');
writeJson(newCatalogPath, newCatalog);
console.log(`New catalog structure written to ${newCatalogPath}`);