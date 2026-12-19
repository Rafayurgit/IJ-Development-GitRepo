const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const Admin = require('../models/Admin');
const { requireAdmin } = require('../middleware/requireAdmin');

const router = express.Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
});

function cookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/api',
    maxAge: 4 * 60 * 60 * 1000,
  };
}

router.post('/login', loginLimiter, async (req, res, next) => {
  try {
    const email = String(req.body?.email || '').toLowerCase().trim();
    const password = String(req.body?.password || '');

    const admin = await Admin.findOne({ email });
    if (!admin) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    if (admin.lockUntil && admin.lockUntil > new Date()) {
      return res.status(423).json({ error: 'Account temporarily locked. Try later.' });
    }

    const ok = await bcrypt.compare(password, admin.passwordHash);
    if (!ok) {
      admin.failedAttempts += 1;
      if (admin.failedAttempts >= 5) {
        admin.lockUntil = new Date(Date.now() + 15 * 60 * 1000);
        admin.failedAttempts = 0;
      }
      await admin.save();
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    admin.failedAttempts = 0;
    admin.lockUntil = null;
    await admin.save();

    const token = jwt.sign(
      { sub: String(admin._id), ver: admin.tokenVersion },
      process.env.JWT_SECRET,
      { expiresIn: '4h' }
    );

    res.cookie('ij_admin', token, cookieOptions());
    res.json({ authenticated: true, email: admin.email });
  } catch (err) {
    next(err);
  }
});

router.post('/logout', requireAdmin, async (req, res, next) => {
  try {
    await Admin.findByIdAndUpdate(req.admin._id, { $inc: { tokenVersion: 1 } });
    res.clearCookie('ij_admin', { path: '/api' });
    res.json({ authenticated: false });
  } catch (err) {
    next(err);
  }
});

router.get('/me', requireAdmin, (req, res) => {
  res.json({ authenticated: true, email: req.admin.email });
});

module.exports = router;