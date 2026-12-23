const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3005;

app.use(cors());
app.use(express.json());

let notes = [];
let nextId = 1;

function validateNote(body, requireTitle = false) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return 'Request body must be a JSON object';
  }
  if ((requireTitle || body.title !== undefined) &&
      (typeof body.title !== 'string' || !body.title.trim())) {
    return 'title is required and must be a non-empty string';
  }
  if (body.content !== undefined && typeof body.content !== 'string') {
    return 'content must be a string';
  }
  if (body.content !== undefined && [...body.content].length > 1000) {
    return 'content must be 1000 characters or fewer';
  }
  return null;
}

app.get('/api/notes', (req, res) => {
  const { q, sort } = req.query;
  if ((q !== undefined && typeof q !== 'string') ||
      (sort !== undefined && sort !== 'newest' && sort !== 'oldest')) {
    return res.status(400).json({ error: 'q must be a string and sort must be newest or oldest' });
  }

  let result = notes;
  if (q !== undefined) {
    const keyword = q.toLowerCase();
    result = result.filter((note) =>
      note.title.toLowerCase().includes(keyword) || note.content.toLowerCase().includes(keyword),
    );
  }
  if (sort) {
    result = [...result].sort((a, b) => sort === 'newest' ? b.id - a.id : a.id - b.id);
  }
  res.json(result);
});

app.get('/api/notes/:id', (req, res) => {
  const note = notes.find((item) => String(item.id) === req.params.id);
  if (!note) return res.status(404).json({ error: 'Note not found' });
  res.json(note);
});

app.post('/api/notes', (req, res) => {
  const isBatch = Array.isArray(req.body);
  const input = isBatch ? req.body : [req.body];
  if (input.length === 0) {
    return res.status(400).json({ error: 'At least one note is required' });
  }

  for (const [index, item] of input.entries()) {
    const error = validateNote(item, true);
    if (error) return res.status(400).json({ error: isBatch ? `Note ${index + 1}: ${error}` : error });
  }

  const now = new Date().toISOString();
  const created = input.map((item) => ({
    id: nextId++,
    title: item.title.trim(),
    content: item.content ?? '',
    createdAt: now,
    updatedAt: now,
  }));
  notes.push(...created);
  res.status(201).json(isBatch ? created : created[0]);
});

app.put('/api/notes/:id', (req, res) => {
  const note = notes.find((item) => String(item.id) === req.params.id);
  if (!note) return res.status(404).json({ error: 'Note not found' });

  const error = validateNote(req.body);
  if (error) return res.status(400).json({ error });
  if (req.body.title !== undefined) note.title = req.body.title.trim();
  if (req.body.content !== undefined) note.content = req.body.content;
  note.updatedAt = new Date().toISOString();
  res.json(note);
});

app.delete('/api/notes/:id', (req, res) => {
  const index = notes.findIndex((item) => String(item.id) === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Note not found' });
  notes.splice(index, 1);
  res.sendStatus(204);
});

app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON' });
  }
  next(err);
});

if (require.main === module) {
  app.listen(PORT, () => console.log(`Notes API running at http://localhost:${PORT}`));
}

module.exports = app;
