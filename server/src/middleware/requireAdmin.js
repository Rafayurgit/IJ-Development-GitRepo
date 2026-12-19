const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');

async function requireAdmin(req, res, next) {
  try {
    const token = req.cookies?.ij_admin;
    if (!token) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const admin = await Admin.findById(payload.sub).select('email tokenVersion');
    if (!admin || admin.tokenVersion !== payload.ver) {
      return res.status(401).json({ error: 'Session expired' });
    }

    req.admin = admin;
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid session' });
  }
}

module.exports = { requireAdmin };