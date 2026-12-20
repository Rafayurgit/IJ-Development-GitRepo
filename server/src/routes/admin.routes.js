const express = require('express');
const Tool = require('../models/Tool');
const { requireAdmin } = require('../middleware/requireAdmin');
const { validateToolUrl } = require('../utils/validateToolUrl');

const router = express.Router();
router.use(requireAdmin);

function formatToolError(err) {
  if (err?.code === 11000) {
    const dupField = Object.keys(err.keyPattern || {})[0] || 'slug';
    return {
      status: 409,
      body: {
        error: `${dupField[0].toUpperCase()}${dupField.slice(1)} already exists`,
        fields: { [dupField]: `This ${dupField} is already in use.` },
      },
    };
  }

  if (err?.name === 'ValidationError') {
    const fields = {};
    for (const [path, detail] of Object.entries(err.errors || {})) {
      if (path === 'slug') {
        fields.slug = 'Use lowercase letters, numbers, and hyphens only (e.g. photo-jugaad).';
      } else if (path === 'iconKey') {
        fields.iconKey = 'Choose a valid icon from the list.';
      } else {
        fields[path] = detail.message;
      }
    }
    return {
      status: 400,
      body: {
        error: 'Please fix the highlighted fields.',
        fields,
      },
    };
  }

  if (
    err?.message &&
    (err.message.includes('URL') || err.message.includes('Host') || err.message.includes('https://'))
  ) {
    return {
      status: 400,
      body: {
        error: err.message,
        fields: { url: err.message },
      },
    };
  }

  return null;
}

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
      iconKey: req.body.iconKey || 'wrench',
      openMode: req.body.openMode || 'new_tab',
      status,
      order: Number(req.body.order ?? 0),
      isVisible: req.body.isVisible !== false,
    });

    res.status(201).json({ tool });
  } catch (err) {
    const mapped = formatToolError(err);
    if (mapped) return res.status(mapped.status).json(mapped.body);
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
    const existing = await Tool.findById(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Tool not found' });

    const allowed = [
      'name',
      'slug',
      'category',
      'tagline',
      'iconKey',
      'openMode',
      'status',
      'order',
      'isVisible',
    ];

    for (const key of allowed) {
      if (req.body[key] !== undefined) existing[key] = req.body[key];
    }

    if (req.body.url !== undefined || req.body.status !== undefined) {
      const candidateUrl = req.body.url !== undefined ? req.body.url : existing.url;
      existing.url = validateToolUrl(candidateUrl, existing.status);
    }

    await existing.save();
    res.json({ tool: existing });
  } catch (err) {
    const mapped = formatToolError(err);
    if (mapped) return res.status(mapped.status).json(mapped.body);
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