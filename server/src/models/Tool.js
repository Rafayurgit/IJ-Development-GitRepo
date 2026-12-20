const mongoose = require('mongoose');

const ICON_KEYS = ['wrench', 'camera', 'play', 'globe', 'sparkles', 'link'];

const toolSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    },
    category: { type: String, required: true, trim: true, lowercase: true },
    tagline: { type: String, trim: true, maxlength: 120, default: '' },
    url: { type: String, required: true, trim: true },
    iconKey: { type: String, enum: ICON_KEYS, default: 'wrench' },
    openMode: { type: String, enum: ['new_tab', 'redirect', 'embed'], default: 'new_tab' },
    status: { type: String, enum: ['live', 'beta', 'wip', 'maintenance'], default: 'wip' },
    order: { type: Number, default: 0, index: true },
    isVisible: { type: Boolean, default: true, index: true },
    clicks: { type: Number, default: 0 },
  },
  { timestamps: true }
);

toolSchema.index({ isVisible: 1, category: 1, order: 1 });

module.exports = mongoose.model('Tool', toolSchema);
module.exports.ICON_KEYS = ICON_KEYS;