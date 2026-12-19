const express = require('express');
const rateLimit = require('express-rate-limit');
const Tool = require('../models/Tool');

const router = express.Router();

const clickLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
});

router.get('/tools', async (req, res, next) => {
  try {
    const filter = { isVisible: true };
    if (req.query.category && req.query.category !== 'all') {
      filter.category = String(req.query.category).toLowerCase().trim();
    }

    const tools = await Tool.find(filter)
      .select('name slug category tagline url openMode status order clicks')
      .sort({ order: 1, createdAt: 1 })
      .lean();

    res.set('Cache-Control', 'public, max-age=30');
    res.json({ tools });
  } catch (err) {
    next(err);
  }
});

router.get('/categories', async (req, res, next) => {
  try {
    const categories = await Tool.distinct('category', { isVisible: true });
    res.json({ categories: categories.sort() });
  } catch (err) {
    next(err);
  }
});

router.post('/tools/:slug/click', clickLimiter, async (req, res, next) => {
  try {
    const tool = await Tool.findOneAndUpdate(
      { slug: req.params.slug, isVisible: true },
      { $inc: { clicks: 1 } },
      { new: true }
    ).select('clicks');

    if (!tool) return res.status(404).json({ error: 'Tool not found' });
    res.json({ clicks: tool.clicks });
  } catch (err) {
    next(err);
  }
});

module.exports = router;