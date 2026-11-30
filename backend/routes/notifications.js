const express = require('express');
const router = express.Router();
const { getDb, saveDb } = require('../database/init');
const { v4: uuidv4 } = require('uuid');

router.get('/', (req, res) => {
  try {
    const db = getDb();
    let notifs = db.notifications.filter(n => n.user_id === 'guest');
    if (req.query.unread === 'true') notifs = notifs.filter(n => !n.is_read);
    notifs.sort((a, b) => b.created_at.localeCompare(a.created_at));
    res.json({ notifications: notifs, unread_count: notifs.filter(n => !n.is_read).length });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.patch('/:id/read', (req, res) => {
  try {
    const db = getDb();
    const idx = db.notifications.findIndex(n => n.id === req.params.id);
    if (idx !== -1) { db.notifications[idx].is_read = true; saveDb(db); }
    res.json({ success: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.patch('/read-all', (req, res) => {
  try {
    const db = getDb();
    db.notifications.forEach(n => { if (n.user_id === 'guest') n.is_read = true; });
    saveDb(db);
    res.json({ success: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
