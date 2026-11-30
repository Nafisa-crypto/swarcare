const express = require('express');
const router = express.Router();
const { getDb, saveDb } = require('../database/init');
const { v4: uuidv4 } = require('uuid');

router.get('/', (req, res) => {
  try {
    const db = getDb();
    let guides = db.care_guides || [];
    if (req.query.type) guides = guides.filter(g => g.guide_type === req.query.type);
    res.json({ guides, total: guides.length });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/', (req, res) => {
  try {
    const db = getDb();
    if (!db.care_guides) db.care_guides = [];
    const guide = {
      id: uuidv4(),
      title: req.body.title,
      guide_type: req.body.guide_type || 'procedure',
      steps: req.body.steps || [],
      safety: req.body.safety || '',
      source: req.body.source || '',
      language: req.body.language || 'en',
      is_verified: true,
      created_at: new Date().toISOString()
    };
    db.care_guides.push(guide);
    saveDb(db);
    res.status(201).json(guide);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.delete('/:id', (req, res) => {
  try {
    const db = getDb();
    db.care_guides = (db.care_guides || []).filter(g => g.id !== req.params.id);
    saveDb(db);
    res.json({ success: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
