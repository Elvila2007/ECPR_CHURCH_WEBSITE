const mongoose = require('mongoose');

const sermonSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Title is required'], trim: true, maxlength: 200 },
    speaker: { type: String, default: '', trim: true },
    series: { type: String, default: '', trim: true },
    scripture: { type: String, default: '', trim: true },
    description: { type: String, default: '' },
    mediaUrl: { type: String, default: '' },
    mediaType: { type: String, enum: ['video', 'audio', 'notes'], default: 'video' },
    thumbnail: { type: String, default: '' },
    notesUrl: { type: String, default: '' },
    duration: { type: String, default: '' },
    views: { type: Number, default: 0 },
    preachedAt: { type: Date, default: Date.now },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true }
);

sermonSchema.index({ isPublished: 1, preachedAt: -1 });

module.exports = mongoose.model('Sermon', sermonSchema);
