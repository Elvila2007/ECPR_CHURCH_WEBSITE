const mongoose = require('mongoose');

const siteSlideSchema = new mongoose.Schema(
  {
    eyebrow: { type: String, default: '' },
    title: { type: String, required: [true, 'Title is required'], trim: true, maxlength: 200 },
    subtitle: { type: String, default: '' },
    image: { type: String, default: '' },
    primaryLabel: { type: String, default: '' },
    primaryTo: { type: String, default: '/about' },
    secondaryLabel: { type: String, default: '' },
    secondaryTo: { type: String, default: '/events' },
    displayOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

siteSlideSchema.index({ isActive: 1, displayOrder: 1 });

module.exports = mongoose.model('SiteSlide', siteSlideSchema);
