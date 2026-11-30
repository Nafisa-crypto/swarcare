const express = require('express');
const router = express.Router();
const { getDb, saveDb } = require('../database/init');
const { v4: uuidv4 } = require('uuid');

router.get('/', (req, res) => {
  try {
    const db = getDb();
    let appts = db.appointments.filter(a => a.user_id === 'guest');
    if (req.query.status) appts = appts.filter(a => a.status === req.query.status);
    appts.sort((a, b) => a.appointment_date.localeCompare(b.appointment_date));
    res.json({ appointments: appts, total: appts.length });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/', (req, res) => {
  try {
    const db = getDb();
    const appt = { id: uuidv4(), user_id: 'guest', status: 'upcoming', reminder_set: false, created_at: new Date().toISOString(), ...req.body };
    db.appointments.push(appt);
    saveDb(db);
    res.status(201).json(appt);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.patch('/:id', (req, res) => {
  try {
    const db = getDb();
    const idx = db.appointments.findIndex(a => a.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Not found' });
    db.appointments[idx] = { ...db.appointments[idx], ...req.body };
    saveDb(db);
    res.json(db.appointments[idx]);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.delete('/:id', (req, res) => {
  try {
    const db = getDb();
    db.appointments = db.appointments.filter(a => a.id !== req.params.id);
    saveDb(db);
    res.json({ success: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// GET follow-up readiness summary
router.get('/readiness', (req, res) => {
  try {
    const db = getDb();
    const today = new Date().toISOString().split('T')[0];
    const tasks = db.care_tasks.filter(t => t.user_id === 'guest');
    const monitoring = db.monitoring_records.filter(r => r.user_id === 'guest');
    const upcoming = db.appointments.filter(a => a.status === 'upcoming');
    res.json({
      care_task_completion: { completed: tasks.filter(t => t.status === 'completed').length, total: tasks.length },
      missed_tasks: tasks.filter(t => t.status === 'missed').map(t => ({ title: t.title, date: t.due_date })),
      monitoring_summary: { total_records: monitoring.length, concerning_records: monitoring.filter(m => m.is_concerning).length },
      upcoming_appointments: upcoming,
      investigations: db.investigations.filter(i => i.user_id === 'guest' && i.status === 'upcoming'),
      care_plan_items: db.care_plan_items.filter(c => c.user_id === 'guest' && c.is_active).length,
      documents_count: db.uploaded_documents.filter(d => d.user_id === 'guest' && !d.is_removed).length,
    });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
