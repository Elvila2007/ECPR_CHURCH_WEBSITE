const crypto = require('crypto');
const Donation = require('../models/Donation');
const Campaign = require('../models/Campaign');
const WebsiteSetting = require('../models/WebsiteSetting');
const { sendEmail } = require('../utils/emailService');
const { notifyAdmin } = require('../utils/notifyAdmin');

const METHODS = ['mtn-momo', 'airtel-money', 'bank-transfer', 'card', 'cash'];

const makeReference = () => `ECPR-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

exports.publicCampaigns = async (req, res, next) => {
  try {
    const [campaigns, totals] = await Promise.all([
      Campaign.find({ isActive: true }).sort({ createdAt: -1 }),
      Donation.aggregate([{ $match: { paymentStatus: 'received' } }, { $group: { _id: '$campaign', amountReceived: { $sum: '$amount' }, count: { $sum: 1 } } }]),
    ]);
    const byName = new Map(totals.map((t) => [t._id, t]));
    res.json({
      success: true,
      items: campaigns.map((c) => ({
        ...c.toObject(),
        amountReceived: byName.get(c.name)?.amountReceived || 0,
        donorCount: byName.get(c.name)?.count || 0,
      })),
    });
  } catch (e) { next(e); }
};

exports.initiate = async (req, res, next) => {
  try {
    const amount = Number(req.body.amount);
    const campaign = String(req.body.campaign || '').trim();
    const paymentMethod = String(req.body.paymentMethod || '').trim();
    if (!campaign || !amount || amount <= 0) {
      return res.status(400).json({ success: false, message: 'Campaign and a positive amount are required.' });
    }
    if (!METHODS.includes(paymentMethod)) {
      return res.status(400).json({ success: false, message: 'Select a valid payment method.' });
    }
    const settings = await WebsiteSetting.findOne();
    if (settings && settings.enableOnlineGiving === false) {
      return res.status(403).json({ success: false, message: 'Online giving is currently paused. Please contact the church administration.' });
    }
    const isAnonymous = req.body.isAnonymous === true || req.body.isAnonymous === 'true';
    const item = await Donation.create({
      donorName: isAnonymous ? 'Anonymous' : String(req.body.donorName || '').trim(),
      donorEmail: isAnonymous ? '' : String(req.body.donorEmail || '').trim().toLowerCase(),
      phoneNumber: String(req.body.phoneNumber || '').trim(),
      campaign,
      amount,
      currency: req.body.currency || 'RWF',
      paymentMethod,
      paymentStatus: 'pending',
      reference: makeReference(),
      donationType: req.body.donationType === 'recurring' ? 'recurring' : 'one-time',
      frequency: req.body.donationType === 'recurring' ? (req.body.frequency || 'monthly') : '',
      isAnonymous,
      note: String(req.body.note || '').trim(),
    });
    const instructions = settings?.givingInstructions || 'Complete your transfer using the official ECPR payment details confirmed by the church administration, then quote your reference code. Your record will be verified and marked as received by an administrator.';
    if (item.donorEmail) {
      await sendEmail({
        to: item.donorEmail,
        subject: `ECPR Giving Intent · ${item.reference}`,
        html: `<div style="font-family:Arial,sans-serif;line-height:1.6;color:#252B36"><h2 style="color:#14213D">Thank you for your generosity</h2><p>Your giving intent has been recorded.</p><p><strong>Reference:</strong> ${item.reference}<br/><strong>Campaign:</strong> ${item.campaign}<br/><strong>Amount:</strong> ${item.amount.toLocaleString()} ${item.currency}<br/><strong>Method:</strong> ${item.paymentMethod}</p><p>${instructions}</p><p>Use <strong>My ECPR</strong> on the website with this email to track confirmation.</p></div>`,
      }).catch(() => {});
    }
    await notifyAdmin({
      subject: 'New giving intent',
      body: `${item.donorName || 'Anonymous'} pledged ${item.amount.toLocaleString()} ${item.currency} for "${item.campaign}" via ${item.paymentMethod}. Reference: ${item.reference}.`,
      label: 'Giving',
    });
    res.status(201).json({ success: true, item, instructions });
  } catch (e) { next(e); }
};

exports.lookup = async (req, res, next) => {
  try {
    const item = await Donation.findOne({ reference: String(req.params.reference || '').trim().toUpperCase() }).select('reference campaign amount currency paymentMethod paymentStatus donationDate donationType frequency');
    if (!item) return res.status(404).json({ success: false, message: 'Reference not found.' });
    res.json({ success: true, item });
  } catch (e) { next(e); }
};
