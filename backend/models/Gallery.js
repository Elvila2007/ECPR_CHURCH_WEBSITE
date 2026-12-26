const mongoose = require('mongoose');

const gallerySchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Title is required'], trim: true, maxlength: 150 },
    description: { type: String, default: '' },
    mediaType: { type: String, enum: ['image', 'video'], required: [true, 'Media type is required'] },
    mediaUrl: { type: String, required: [true, 'Media URL is required'] },
    publicId: { type: String, default: '' },
    category: { type: String, default: 'General', trim: true },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

gallerySchema.index({ mediaType: 1, category: 1, createdAt: -1 });

module.exports = mongoose.model('Gallery', gallerySchema);
