const mongoose = require('mongoose');

const scheduledPublishSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    target: { type: String, enum: ['news', 'event', 'sermon'], required: true },
    payload: { type: mongoose.Schema.Types.Mixed, required: true },
    publishAt: { type: Date, required: true },
    status: { type: String, enum: ['scheduled', 'published', 'cancelled'], default: 'scheduled' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    resultId: { type: String, default: '' },
  },
  { timestamps: true }
);

scheduledPublishSchema.index({ status: 1, publishAt: 1 });

module.exports = mongoose.model('ScheduledPublish', scheduledPublishSchema);
