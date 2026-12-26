const mongoose = require('mongoose');

const campaignSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Campaign name is required'], trim: true, maxlength: 200 },
    description: { type: String, default: '' },
    goalAmount: { type: Number, default: 0, min: 0 },
    currency: { type: String, default: 'RWF' },
    image: { type: String, default: '' },
    deadline: { type: Date, default: null },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Campaign', campaignSchema);
