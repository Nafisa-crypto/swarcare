const express = require('express');
const router = express.Router();
const { getDb, saveDb } = require('../database/init');
const { v4: uuidv4 } = require('uuid');

router.get('/', (req, res) => {
  try {
    const db = getDb();
    let records = db.monitoring_records.filter(r => r.user_id === 'guest');
    if (req.query.type) records = records.filter(r => r.measurement_type === req.query.type);
    if (req.query.days) {
      const cutoff = new Date(Date.now() - parseInt(req.query.days) * 86400000).toISOString();
      records = records.filter(r => r.recorded_at >= cutoff);
    }
    records.sort((a, b) => a.recorded_at.localeCompare(b.recorded_at));
    const thresholds = db.monitoring_thresholds.filter(t => t.user_id === 'guest');
    res.json({ records, thresholds, total: records.length });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/', (req, res) => {
  try {
    const db = getDb();
    const thresholds = db.monitoring_thresholds.filter(t => t.user_id === 'guest' && t.measurement_type === req.body.measurement_type);
    const threshold = thresholds[0];
    let is_concerning = false;
    if (threshold && req.body.value_primary) {
      is_concerning = req.body.value_primary < threshold.min_value || req.body.value_primary > threshold.max_value;
    }
    const record = { id: uuidv4(), user_id: 'guest', recorded_at: new Date().toISOString(), source: 'manual', is_concerning, ...req.body };
    db.monitoring_records.push(record);
    saveDb(db);
    res.status(201).json({ ...record, is_concerning, threshold: threshold || null });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/thresholds', (req, res) => {
  try {
    const db = getDb();
    res.json({ thresholds: db.monitoring_thresholds.filter(t => t.user_id === 'guest') });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
