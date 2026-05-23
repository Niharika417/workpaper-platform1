const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

const WORKPAPERS_DIR = path.join(__dirname, 'workpapers');

// In-memory store for saves (replace with DB in production)
const saveStore = {};

// GET /api/workpapers — list all available workpapers
app.get('/api/workpapers', (req, res) => {
  try {
    const files = fs.readdirSync(WORKPAPERS_DIR).filter(f => f.endsWith('.json'));
    const list = files.map(f => {
      const raw = JSON.parse(fs.readFileSync(path.join(WORKPAPERS_DIR, f), 'utf-8'));
      return { id: raw._id, label: raw.label, metadata: raw.metadata || {} };
    });
    res.json({ data: list });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/workpapers/:id — fetch single workpaper
app.get('/api/workpapers/:id', (req, res) => {
  const { id } = req.params;
  const filePath = path.join(WORKPAPERS_DIR, `${id}.json`);
  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: `Workpaper '${id}' not found` });
  }
  try {
    const raw = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
    // Merge any saved changes
    const saved = saveStore[id] || {};
    res.json({ data: raw, savedChanges: saved });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/workpaper/save — save diff changes
app.post('/api/workpaper/save', (req, res) => {
  const { workpaperId, changes } = req.body;
  if (!workpaperId || !Array.isArray(changes)) {
    return res.status(400).json({ error: 'workpaperId and changes[] required' });
  }
  if (!saveStore[workpaperId]) saveStore[workpaperId] = {};
  changes.forEach(({ id, value }) => {
    saveStore[workpaperId][id] = value;
  });
  res.json({
    success: true,
    saved: changes.length,
    workpaperId,
    timestamp: new Date().toISOString()
  });
});

app.listen(PORT, () => {
  console.log(`Workpaper API running on http://localhost:${PORT}`);
});
