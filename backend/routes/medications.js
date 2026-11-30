const express = require('express');
const router = express.Router();
const { getDb, saveDb } = require('../database/init');
const { v4: uuidv4 } = require('uuid');

router.get('/', (req, res) => {
  try {
    const db = getDb();
    let meds = db.medications.filter(m => m.user_id === 'guest');
    if (req.query.status) meds = meds.filter(m => m.status === req.query.status);
    res.json({ medications: meds, total: meds.length });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/:id', (req, res) => {
  try {
    const db = getDb();
    const med = db.medications.find(m => m.id === req.params.id);
    if (!med) return res.status(404).json({ error: 'Not found' });
    res.json(med);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/', (req, res) => {
  try {
    const db = getDb();
    const med = { id: uuidv4(), user_id: 'guest', status: 'active', created_at: new Date().toISOString(), ...req.body };
    db.medications.push(med);
    saveDb(db);
    res.status(201).json(med);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.patch('/:id', (req, res) => {
  try {
    const db = getDb();
    const idx = db.medications.findIndex(m => m.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Not found' });
    db.medications[idx] = { ...db.medications[idx], ...req.body };
    saveDb(db);
    res.json(db.medications[idx]);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
