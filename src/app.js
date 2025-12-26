// catalog is your parsed JSON { metadata, tracks }
for (const t of Object.values(catalog.tracks)) {
  await fetch('http://localhost:4000/api/songs', {
    method: 'POST',
    headers: {'Content-Type':'application/json'},
    body: JSON.stringify({
      filename: t.context?.source || t.id,
      title: t.title,
      artist: t.artist,
      description: t.description || ''
    })
  });
}