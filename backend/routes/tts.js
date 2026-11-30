const express = require('express');
const router = express.Router();

function splitTextIntoChunks(text, maxLen = 180) {
  const chunks = [];
  let remaining = text.trim();

  while (remaining.length > 0) {
    if (remaining.length <= maxLen) {
      chunks.push(remaining);
      break;
    }
    // Prefer splitting at sentence end or comma or space
    let splitIdx = -1;
    for (const sep of ['.', '।', '!', '?', ',', ';', ' ']) {
      const idx = remaining.lastIndexOf(sep, maxLen);
      if (idx > maxLen * 0.4) {
        splitIdx = idx + 1;
        break;
      }
    }
    if (splitIdx === -1) splitIdx = maxLen;
    chunks.push(remaining.slice(0, splitIdx).trim());
    remaining = remaining.slice(splitIdx).trim();
  }
  return chunks.filter(Boolean);
}

router.get('/', async (req, res) => {
  try {
    const text = (req.query.text || '').toString().trim();
    const lang = ['en', 'hi', 'te'].includes(req.query.lang) ? req.query.lang : 'en';

    if (!text) {
      return res.status(400).json({ error: 'Text is required' });
    }

    const chunks = splitTextIntoChunks(text, 180);
    const buffers = [];

    for (const chunk of chunks) {
      const url = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(chunk)}&tl=${lang}&client=tw-ob`;
      const response = await fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          'Referer': 'https://translate.google.com/',
        },
      });
      if (!response.ok) {
        throw new Error(`TTS upstream returned ${response.status}`);
      }
      const arrBuf = await response.arrayBuffer();
      buffers.push(Buffer.from(arrBuf));
    }

    const combined = Buffer.concat(buffers);
    res.set({
      'Content-Type': 'audio/mpeg',
      'Content-Length': combined.length,
      'Cache-Control': 'no-store',
    });
    res.send(combined);
  } catch (err) {
    console.error('TTS error:', err.message);
    res.status(502).json({ error: 'TTS generation failed' });
  }
});

module.exports = router;
