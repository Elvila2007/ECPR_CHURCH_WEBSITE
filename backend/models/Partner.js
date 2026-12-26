const mongoose = require('mongoose');

const partnerSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Partner name is required'], trim: true, unique: true, maxlength: 150 },
    description: { type: String, default: '' },
    logo: { type: String, default: '' },
    website: { type: String, default: '', trim: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Partner', partnerSchema);
