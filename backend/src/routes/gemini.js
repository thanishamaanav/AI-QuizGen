// src/routes/gemini.js
const express = require('express');
const router = express.Router();
const { generateGeminiResponse } = require('../gemini');

// POST /api/gemini with JSON { prompt: "..." }
router.post('/', async (req, res) => {
  const { prompt } = req.body;
  if (!prompt) {
    return res.status(400).json({ error: 'Prompt is required' });
  }
  try {
    const text = await generateGeminiResponse(prompt);
    res.json({ response: text });
  } catch (err) {
    res.status(500).json({ error: 'Gemini API error' });
  }
});

module.exports = router;
