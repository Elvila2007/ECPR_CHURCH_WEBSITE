const mongoose = require('mongoose');

const rsvpSchema = new mongoose.Schema(
  {
    eventId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true, index: true },
    fullName: { type: String, required: [true, 'Full name is required'], trim: true, maxlength: 120 },
    email: { type: String, required: [true, 'Email is required'], trim: true, lowercase: true },
    phone: { type: String, default: '', trim: true },
    guests: { type: Number, default: 1, min: 1, max: 20 },
    note: { type: String, default: '', trim: true, maxlength: 500 },
  },
  { timestamps: true }
);

rsvpSchema.index({ eventId: 1, email: 1 });

module.exports = mongoose.model('Rsvp', rsvpSchema);
