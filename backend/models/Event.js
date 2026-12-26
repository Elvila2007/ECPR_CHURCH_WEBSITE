const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Title is required'], trim: true, maxlength: 200 },
    description: { type: String, required: [true, 'Description is required'] },
    image: { type: String, default: '' },
    location: { type: String, default: '', trim: true },
    eventDate: { type: Date, required: [true, 'Event date is required'] },
    startTime: { type: String, default: '' },
    endTime: { type: String, default: '' },
    organizer: { type: String, default: '' },
    registrationDetails: { type: String, default: '' },
    status: { type: String, enum: ['upcoming', 'past', 'cancelled'], default: 'upcoming' },
    livestreamUrl: { type: String, default: '' },
    registrationOpen: { type: Boolean, default: true },
  },
  { timestamps: true }
);

eventSchema.index({ eventDate: 1, status: 1 });

module.exports = mongoose.model('Event', eventSchema);
