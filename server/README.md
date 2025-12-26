# Local backend for SongGuesser

This is a minimal Express + SQLite backend used to store song metadata (filename, title, artist, description).

Quick start:

```bash
npm install
npm run server
```

- The server listens on `http://localhost:4000` by default.
- API endpoints:
  - `GET /api/songs` — list all songs
  - `GET /api/songs/:id` — get song by id
  - `POST /api/songs` — create { filename, title, artist, description }
  - `PUT /api/songs/:id` — update fields
  - `DELETE /api/songs/:id` — delete song

Seeding:
- On server start, it will try to read `Shortened/manifest.json` and insert any filenames found (if not already present). Place your audio files in `Shortened/` and list them in the manifest.
