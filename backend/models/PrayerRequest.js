const mongoose = require('mongoose');

const prayerRequestSchema = new mongoose.Schema(
  {
    fullName: { type: String, default: '', trim: true, maxlength: 100 },
    email: { type: String, default: '', trim: true, lowercase: true },
    phone: { type: String, default: '', trim: true },
    request: { type: String, required: [true, 'Prayer request is required'], trim: true, minlength: 5, maxlength: 3000 },
    status: { type: String, enum: ['pending', 'in-progress', 'completed'], default: 'pending' },
    isPrivate: { type: Boolean, default: true },
  },
  { timestamps: true }
);

prayerRequestSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model('PrayerRequest', prayerRequestSchema);
