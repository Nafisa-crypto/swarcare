const express = require('express');
const router = express.Router();
const { getDb, saveDb } = require('../database/init');
const { v4: uuidv4 } = require('uuid');

router.get('/', (req, res) => {
  try {
    const db = getDb();
    let inv = db.investigations.filter(i => i.user_id === 'guest');
    if (req.query.status) inv = inv.filter(i => i.status === req.query.status);
    res.json({ investigations: inv, total: inv.length });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/', (req, res) => {
  try {
    const db = getDb();
    const inv = { id: uuidv4(), user_id: 'guest', status: 'upcoming', created_at: new Date().toISOString(), ...req.body };
    db.investigations.push(inv);
    saveDb(db);
    res.status(201).json(inv);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.patch('/:id', (req, res) => {
  try {
    const db = getDb();
    const idx = db.investigations.findIndex(i => i.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Not found' });
    db.investigations[idx] = { ...db.investigations[idx], ...req.body };
    saveDb(db);
    res.json(db.investigations[idx]);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
