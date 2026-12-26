const mongoose = require('mongoose');

const ministrySchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Ministry name is required'], trim: true, unique: true, maxlength: 150 },
    description: { type: String, required: [true, 'Description is required'] },
    leader: { type: String, default: '', trim: true },
    image: { type: String, default: '' },
    activities: [{ type: String, trim: true }],
    status: { type: String, enum: ['draft', 'published'], default: 'draft' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Ministry', ministrySchema);
