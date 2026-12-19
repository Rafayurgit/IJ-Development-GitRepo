const express = require('express');
const Tool = require('../models/Tool');
const { requireAdmin } = require('../middleware/requireAdmin');
const { validateToolUrl } = require('../utils/validateToolUrl');

const router = express.Router();
router.use(requireAdmin);

router.get('/tools', async (req, res, next) => {
  try {
    const tools = await Tool.find().sort({ order: 1, createdAt: 1 }).lean();
    res.json({ tools });
  } catch (err) {
    next(err);
  }
});

router.post('/tools', async (req, res, next) => {
  try {
    const status = req.body.status || 'wip';
    const cleanUrl = validateToolUrl(req.body.url, status);

    const tool = await Tool.create({
      name: req.body.name,
      slug: req.body.slug,
      category: req.body.category,
      tagline: req.body.tagline || '',
      url: cleanUrl,
      openMode: req.body.openMode || 'new_tab',
      status,
      order: Number(req.body.order ?? 0),
      isVisible: req.body.isVisible !== false,
    });

    res.status(201).json({ tool });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ error: 'Slug already exists' });
    }
    if (err.name === 'ValidationError' || err.message.includes('URL') || err.message.includes('Host')) {
      return res.status(400).json({ error: err.message });
    }
    next(err);
  }
});

router.patch('/tools/reorder', async (req, res, next) => {
  try {
    const items = Array.isArray(req.body?.items) ? req.body.items : [];
    const ops = items.map((item) => ({
      updateOne: {
        filter: { _id: item.id },
        update: { $set: { order: Number(item.order) } },
      },
    }));

    if (ops.length > 0) {
      await Tool.bulkWrite(ops);
    }
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.patch('/tools/:id', async (req, res, next) => {
  try {
    const updates = {};
    const allowed = ['name', 'slug', 'category', 'tagline', 'openMode', 'status', 'order', 'isVisible'];

    for (const key of allowed) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }

    if (req.body.url !== undefined) {
      updates.url = validateToolUrl(req.body.url, updates.status || 'live');
    }

    const tool = await Tool.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!tool) return res.status(404).json({ error: 'Tool not found' });
    res.json({ tool });
  } catch (err) {
    if (err.name === 'ValidationError' || err.message.includes('URL') || err.message.includes('Host')) {
      return res.status(400).json({ error: err.message });
    }
    next(err);
  }
});

router.delete('/tools/:id', async (req, res, next) => {
  try {
    const deleted = await Tool.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Tool not found' });
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

module.exports = router;