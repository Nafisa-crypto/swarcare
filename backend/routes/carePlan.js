const express = require('express');
const router = express.Router();
const { getDb, saveDb } = require('../database/init');
const { v4: uuidv4 } = require('uuid');

router.get('/', (req, res) => {
  try {
    const db = getDb();
    let items = db.care_plan_items.filter(i => i.user_id === 'guest' && i.is_active);
    if (req.query.category) items = items.filter(i => i.category === req.query.category);
    res.json({ items, total: items.length });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/', (req, res) => {
  try {
    const db = getDb();
    const item = { id: uuidv4(), user_id: 'guest', is_active: true, confirmed_status: 'extracted', created_at: new Date().toISOString(), ...req.body };
    db.care_plan_items.push(item);
    saveDb(db);
    res.status(201).json(item);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.patch('/:id', (req, res) => {
  try {
    const db = getDb();
    const idx = db.care_plan_items.findIndex(i => i.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Item not found' });
    db.care_plan_items[idx] = { ...db.care_plan_items[idx], ...req.body };
    saveDb(db);
    res.json(db.care_plan_items[idx]);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.delete('/:id', (req, res) => {
  try {
    const db = getDb();
    const idx = db.care_plan_items.findIndex(i => i.id === req.params.id);
    if (idx !== -1) { db.care_plan_items[idx].is_active = false; saveDb(db); }
    res.json({ success: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
