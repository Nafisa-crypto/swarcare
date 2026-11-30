const express = require('express');
const router = express.Router();
const { getDb, saveDb } = require('../database/init');
const { v4: uuidv4 } = require('uuid');

// GET all tasks (with filters)
router.get('/', (req, res) => {
  try {
    const db = getDb();
    let tasks = db.care_tasks.filter(t => t.user_id === 'guest');
    if (req.query.date) tasks = tasks.filter(t => t.due_date === req.query.date);
    if (req.query.status) tasks = tasks.filter(t => t.status === req.query.status);
    if (req.query.type) tasks = tasks.filter(t => t.task_type === req.query.type);
    tasks.sort((a, b) => (a.scheduled_time || '').localeCompare(b.scheduled_time || ''));
    res.json({ tasks, total: tasks.length });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// GET task summary (counts)
router.get('/summary', (req, res) => {
  try {
    const db = getDb();
    const today = new Date().toISOString().split('T')[0];
    const tasks = db.care_tasks.filter(t => t.user_id === 'guest' && t.due_date === today);
    const summary = {
      total: tasks.length,
      completed: tasks.filter(t => t.status === 'completed').length,
      pending: tasks.filter(t => t.status === 'pending').length,
      missed: tasks.filter(t => t.status === 'missed').length,
      upcoming: tasks.filter(t => t.status === 'upcoming').length,
    };
    res.json(summary);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// POST create task
router.post('/', (req, res) => {
  try {
    const db = getDb();
    const task = { id: uuidv4(), user_id: 'guest', ...req.body, created_at: new Date().toISOString() };
    db.care_tasks.push(task);
    saveDb(db);
    res.status(201).json(task);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// PATCH update task status
router.patch('/:id', (req, res) => {
  try {
    const db = getDb();
    const idx = db.care_tasks.findIndex(t => t.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Task not found' });
    db.care_tasks[idx] = { ...db.care_tasks[idx], ...req.body, updated_at: new Date().toISOString() };
    if (req.body.status === 'completed') db.care_tasks[idx].completed_at = new Date().toISOString();
    // Log history
    db.task_history.push({ id: uuidv4(), task_id: req.params.id, user_id: 'guest', action: req.body.status || 'updated', status: req.body.status, timestamp: new Date().toISOString() });
    saveDb(db);
    res.json(db.care_tasks[idx]);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// DELETE task
router.delete('/:id', (req, res) => {
  try {
    const db = getDb();
    db.care_tasks = db.care_tasks.filter(t => t.id !== req.params.id);
    saveDb(db);
    res.json({ success: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
