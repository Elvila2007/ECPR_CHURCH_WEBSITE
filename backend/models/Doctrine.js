const mongoose = require('mongoose');

const doctrineSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Title is required'], trim: true, maxlength: 200 },
    sectionNumber: { type: Number, default: 0 },
    content: { type: String, required: [true, 'Content is required'] },
    bibleReferences: [{ type: String, trim: true }],
    language: { type: String, enum: ['en', 'fr'], default: 'en' },
    displayOrder: { type: Number, default: 0 },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true }
);

doctrineSchema.index({ sectionNumber: 1, displayOrder: 1 });

module.exports = mongoose.model('Doctrine', doctrineSchema);
