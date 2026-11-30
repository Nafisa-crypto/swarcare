const express = require('express');
const router = express.Router();
const { getDb, saveDb } = require('../database/init');
const { v4: uuidv4 } = require('uuid');

// Same as documents but filtered to medical records categories
const MEDICAL_CATEGORIES = ['discharge_summary','prescription','lab_report','imaging','referral','other'];

router.get('/', (req, res) => {
  try {
    const db = getDb();
    let docs = db.uploaded_documents.filter(d => d.user_id === 'guest' && !d.is_removed);
    if (req.query.category) docs = docs.filter(d => d.category === req.query.category);
    if (req.query.search) {
      const q = req.query.search.toLowerCase();
      docs = docs.filter(d => d.original_name.toLowerCase().includes(q) || (d.notes || '').toLowerCase().includes(q) || (d.extracted_text || '').toLowerCase().includes(q));
    }
    docs.sort((a, b) => b.upload_date.localeCompare(a.upload_date));
    res.json({ records: docs, total: docs.length, categories: MEDICAL_CATEGORIES });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
