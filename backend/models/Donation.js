const mongoose = require('mongoose');

const donationSchema = new mongoose.Schema(
  {
    donorName: { type: String, default: '', trim: true, maxlength: 120 },
    donorEmail: { type: String, default: '', trim: true, lowercase: true },
    campaign: { type: String, required: [true, 'Campaign is required'], trim: true, maxlength: 200 },
    amount: { type: Number, required: [true, 'Amount is required'], min: [0, 'Amount must be positive'] },
    currency: { type: String, default: 'RWF', trim: true },
    paymentMethod: { type: String, default: 'other', trim: true },
    transactionReference: { type: String, default: '', trim: true },
    paymentStatus: { type: String, enum: ['pending', 'received', 'cancelled'], default: 'pending' },
    donationDate: { type: Date, default: Date.now },
    reference: { type: String, default: '', trim: true, index: true },
    donationType: { type: String, enum: ['one-time', 'recurring'], default: 'one-time' },
    frequency: { type: String, enum: ['weekly', 'monthly', 'quarterly', 'yearly'], default: '' },
    isAnonymous: { type: Boolean, default: false },
    phoneNumber: { type: String, default: '', trim: true },
    note: { type: String, default: '', trim: true, maxlength: 500 },
  },
  { timestamps: true }
);

donationSchema.index({ campaign: 1, donationDate: -1 });

module.exports = mongoose.model('Donation', donationSchema);
