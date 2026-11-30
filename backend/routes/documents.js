const express = require('express');
const router = express.Router();
const { getDb, saveDb } = require('../database/init');
const { v4: uuidv4 } = require('uuid');
const upload = require('../middleware/upload');
const path = require('path');
const fs = require('fs');

// GET all documents
router.get('/', (req, res) => {
  try {
    const db = getDb();
    let docs = db.uploaded_documents.filter(d => d.user_id === 'guest' && !d.is_removed);
    if (req.query.category) docs = docs.filter(d => d.category === req.query.category);
    res.json({ documents: docs, total: docs.length });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// POST upload document
router.post('/upload', upload.single('file'), (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    const db = getDb();
    const doc = {
      id: uuidv4(),
      user_id: 'guest',
      filename: req.file.filename,
      original_name: req.file.originalname,
      file_type: req.file.mimetype,
      file_size: req.file.size,
      category: req.body.category || detectCategory(req.file.originalname),
      upload_date: new Date().toISOString(),
      tags: req.body.tags ? JSON.parse(req.body.tags) : [],
      notes: req.body.notes || '',
      extracted_text: req.body.extracted_text || '',
      ocr_confidence: parseFloat(req.body.ocr_confidence) || 0,
      processing_status: 'uploaded',
      is_removed: false,
      url: `/uploads/${req.file.filename}`
    };
    db.uploaded_documents.push(doc);
    saveDb(db);
    res.status(201).json(doc);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// GET single document
router.get('/:id', (req, res) => {
  try {
    const db = getDb();
    const doc = db.uploaded_documents.find(d => d.id === req.params.id);
    if (!doc) return res.status(404).json({ error: 'Document not found' });
    res.json(doc);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// PATCH update document
router.patch('/:id', (req, res) => {
  try {
    const db = getDb();
    const idx = db.uploaded_documents.findIndex(d => d.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Document not found' });
    db.uploaded_documents[idx] = { ...db.uploaded_documents[idx], ...req.body, updated_at: new Date().toISOString() };
    saveDb(db);
    res.json(db.uploaded_documents[idx]);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// DELETE (soft delete) document
router.delete('/:id', (req, res) => {
  try {
    const db = getDb();
    const idx = db.uploaded_documents.findIndex(d => d.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Document not found' });
    db.uploaded_documents[idx].is_removed = true;
    saveDb(db);
    res.json({ success: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// POST compare two documents
router.post('/compare', (req, res) => {
  try {
    const { doc1_id, doc2_id } = req.body;
    const db = getDb();
    const doc1 = db.uploaded_documents.find(d => d.id === doc1_id);
    const doc2 = db.uploaded_documents.find(d => d.id === doc2_id);
    if (!doc1 || !doc2) return res.status(404).json({ error: 'One or both documents not found' });
    res.json({ doc1, doc2, comparison: 'Text comparison requires OCR extraction. Upload documents with extracted text for comparison.' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

function detectCategory(filename) {
  const f = filename.toLowerCase();
  if (f.includes('discharge') || f.includes('summary')) return 'discharge_summary';
  if (f.includes('prescription') || f.includes('rx')) return 'prescription';
  if (f.includes('lab') || f.includes('blood') || f.includes('report')) return 'lab_report';
  if (f.includes('xray') || f.includes('mri') || f.includes('scan') || f.includes('imaging')) return 'imaging';
  if (f.includes('referral')) return 'referral';
  return 'other';
}

module.exports = router;
