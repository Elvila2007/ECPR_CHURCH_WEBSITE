const mongoose = require('mongoose');

const nameRegex = /^[A-Za-zÀ-ÖØ-öø-ÿ' -]+$/;
const phoneRegex = /^\+[1-9]\d{6,14}$/;

const leaderSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: [2, 'Full name must be at least 2 characters'],
      maxlength: [120, 'Full name must be at most 120 characters'],
      match: [nameRegex, 'Full name can contain letters, spaces, apostrophes, and hyphens only'],
    },
    position: { type: String, required: [true, 'Position is required'], trim: true, maxlength: 120 },
    biography: { type: String, default: '' },
    image: { type: String, default: '' },
    responsibilities: { type: String, default: '' },
    contactEmail: { type: String, default: '', trim: true, lowercase: true },
    phone: {
      type: String,
      default: '',
      trim: true,
      validate: {
        validator: (v) => !v || phoneRegex.test(v),
        message: 'Phone number must include country code (e.g. +250788123456)',
      },
    },
    displayOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

leaderSchema.index({ displayOrder: 1, createdAt: -1 });

module.exports = mongoose.model('Leader', leaderSchema);
