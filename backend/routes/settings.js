const express = require('express');
const router = express.Router();
const { getDb, saveDb } = require('../database/init');
const { v4: uuidv4 } = require('uuid');

router.get('/', (req, res) => {
  try {
    const db = getDb();
    const prefs = {};
    db.user_preferences.filter(p => p.user_id === 'guest').forEach(p => { prefs[p.preference_key] = p.preference_value; });
    res.json({ preferences: prefs });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.patch('/', (req, res) => {
  try {
    const db = getDb();
    Object.entries(req.body).forEach(([key, value]) => {
      const idx = db.user_preferences.findIndex(p => p.user_id === 'guest' && p.preference_key === key);
      if (idx !== -1) db.user_preferences[idx].preference_value = String(value);
      else db.user_preferences.push({ id: uuidv4(), user_id: 'guest', preference_key: key, preference_value: String(value) });
    });
    saveDb(db);
    res.json({ success: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
