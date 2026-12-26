const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const MemberAccess = require('../models/MemberAccess');
const Donation = require('../models/Donation');
const PrayerRequest = require('../models/PrayerRequest');
const Rsvp = require('../models/Rsvp');
const NewsletterSubscriber = require('../models/NewsletterSubscriber');
const { sendEmail } = require('../utils/emailService');

const emailOf = (req) => {
  let email = String(req.body?.email || req.query?.email || '').trim().toLowerCase();
  if (!email && req.userToken?.email) email = req.userToken.email;
  return email;
};

const requireAccess = (req, res, next) => {
  try {
    const auth = req.headers.authorization || '';
    if (!auth.startsWith('Bearer ')) return res.status(401).json({ success: false, message: 'Verification required.' });
    req.userToken = jwt.verify(auth.split(' ')[1], process.env.JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ success: false, message: 'Session expired. Please verify again.' });
  }
};

exports.requestCode = async (req, res, next) => {
  try {
    const email = emailOf(req);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ success: false, message: 'Enter a valid email address.' });
    const code = String(crypto.randomInt(100000, 999999));
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);
    await MemberAccess.findOneAndUpdate({ email }, { code, expiresAt, attempts: 0 }, { upsert: true, new: true });
    const result = await sendEmail({
      to: email,
      subject: `Your ECPR verification code: ${code}`,
      html: `<div style="font-family:Arial,sans-serif;line-height:1.6;color:#252B36"><h2 style="color:#14213D">My ECPR</h2><p>Your verification code is <strong style="font-size:22px;letter-spacing:4px;color:#6D1F36">${code}</strong></p><p>It expires in 15 minutes. Never share this code with anyone.</p></div>`,
    }).catch(() => ({ skipped: true }));
    res.json({ success: true, emailSent: !result.skipped, demoCode: result.skipped && process.env.NODE_ENV !== 'production' ? code : undefined });
  } catch (e) { next(e); }
};

exports.verifyCode = async (req, res, next) => {
  try {
    const email = emailOf(req);
    const code = String(req.body.code || '').trim();
    const record = await MemberAccess.findOne({ email });
    if (!record || record.expiresAt < new Date() || record.code !== code) {
      if (record) { record.attempts += 1; await record.save(); }
      return res.status(400).json({ success: false, message: 'Invalid or expired code.' });
    }
    await MemberAccess.deleteOne({ _id: record._id });
    const token = jwt.sign({ email }, process.env.JWT_SECRET, { expiresIn: '24h' });
    res.json({ success: true, token, email });
  } catch (e) { next(e); }
};

exports.summary = [requireAccess, async (req, res, next) => {
  try {
    const email = req.userToken.email;
    const [donations, prayers, rsvps, subscriber] = await Promise.all([
      Donation.find({ donorEmail: email }).sort({ createdAt: -1 }).limit(50).select('reference campaign amount currency paymentStatus paymentMethod donationDate donationType'),
      PrayerRequest.find({ email }).sort({ createdAt: -1 }).limit(30).select('request status createdAt'),
      Rsvp.find({ email }).populate('eventId', 'title eventDate location').sort({ createdAt: -1 }).limit(30),
      NewsletterSubscriber.findOne({ email }).select('email createdAt'),
    ]);
    res.json({ success: true, items: { donations, prayers, rsvps, subscribed: !!subscriber } });
  } catch (e) { next(e); }
}];
