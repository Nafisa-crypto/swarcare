const express = require('express');
const router = express.Router();
const { getDb } = require('../database/init');

router.get('/', (req, res) => {
  res.json({
    status: 'ok',
    service: 'SwarCare API',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    modules: 24
  });
});

module.exports = router;
