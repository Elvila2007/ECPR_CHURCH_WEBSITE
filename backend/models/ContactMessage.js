const mongoose = require('mongoose');

const contactMessageSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: [true, 'Full name is required'], trim: true, minlength: 2, maxlength: 100 },
    email: { type: String, required: [true, 'Email is required'], trim: true, lowercase: true, match: [/^\S+@\S+\.\S+$/, 'Invalid email'] },
    phone: { type: String, default: '', trim: true },
    subject: { type: String, required: [true, 'Subject is required'], trim: true, maxlength: 200 },
    message: { type: String, required: [true, 'Message is required'], trim: true, minlength: 10, maxlength: 3000 },
    status: { type: String, enum: ['new', 'read', 'replied'], default: 'new' },
  },
  { timestamps: true }
);

contactMessageSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model('ContactMessage', contactMessageSchema);
