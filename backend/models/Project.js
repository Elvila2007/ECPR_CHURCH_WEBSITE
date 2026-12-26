const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Title is required'], trim: true, maxlength: 200 },
    category: { type: String, enum: ['Social', 'Education', 'Medical', 'Other'], required: [true, 'Category is required'] },
    description: { type: String, required: [true, 'Description is required'] },
    objectives: { type: String, default: '' },
    beneficiaries: { type: String, default: '' },
    location: { type: String, default: '' },
    startDate: { type: Date, default: null },
    endDate: { type: Date, default: null },
    image: { type: String, default: '' },
    status: { type: String, enum: ['planned', 'ongoing', 'completed'], default: 'planned' },
    achievements: { type: String, default: '' },
    impact: { type: String, default: '' },
    beneficiariesCount: { type: Number, default: 0, min: 0 },
    budget: { type: Number, default: 0, min: 0 },
    spent: { type: Number, default: 0, min: 0 },
    beforeImage: { type: String, default: '' },
    afterImage: { type: String, default: '' },
  },
  { timestamps: true }
);

projectSchema.index({ category: 1, status: 1, createdAt: -1 });

module.exports = mongoose.model('Project', projectSchema);
