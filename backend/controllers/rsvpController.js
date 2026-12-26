const Rsvp = require('../models/Rsvp');
const Event = require('../models/Event');
const { sendEmail } = require('../utils/emailService');
const { notifyAdmin } = require('../utils/notifyAdmin');

exports.create = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.eventId);
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });
    if (event.registrationOpen === false) return res.status(400).json({ success: false, message: 'Registration is closed for this event.' });
    const item = await Rsvp.create({
      eventId: event._id,
      fullName: String(req.body.fullName || '').trim(),
      email: String(req.body.email || '').trim().toLowerCase(),
      phone: String(req.body.phone || '').trim(),
      guests: Math.max(1, Math.min(20, Number(req.body.guests) || 1)),
      note: String(req.body.note || '').trim(),
    });
    await sendEmail({
      to: item.email,
      subject: `You're registered · ${event.title}`,
      html: `<div style="font-family:Arial,sans-serif;line-height:1.6;color:#252B36"><h2 style="color:#14213D">See you at ${event.title}</h2><p>Thank you, ${item.fullName}. Your RSVP for ${item.guests} person(s) is confirmed.</p><p><strong>Date:</strong> ${new Date(event.eventDate).toLocaleDateString()}<br/><strong>Location:</strong> ${event.location || 'To be announced'}</p></div>`,
    }).catch(() => {});
    await notifyAdmin({ subject: 'New event RSVP', body: `${item.fullName} (${item.email}) registered for "${event.title}" with ${item.guests} guest(s).`, label: 'Events' });
    res.status(201).json({ success: true, item });
  } catch (e) { next(e); }
};

exports.list = async (req, res, next) => {
  try {
    const { eventId, page = 1, limit = 50 } = req.query;
    const q = eventId ? { eventId } : {};
    const skip = (Number(page) - 1) * Number(limit);
    const [items, total] = await Promise.all([
      Rsvp.find(q).populate('eventId', 'title eventDate location').sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      Rsvp.countDocuments(q),
    ]);
    res.json({ success: true, items, total, page: Number(page), pages: Math.ceil(total / Number(limit)) });
  } catch (e) { next(e); }
};

exports.counts = async (req, res, next) => {
  try {
    const items = await Rsvp.aggregate([{ $group: { _id: '$eventId', count: { $sum: '$guests' }, rsvps: { $sum: 1 } } }]);
    res.json({ success: true, items });
  } catch (e) { next(e); }
};

exports.remove = async (req, res, next) => {
  try {
    const item = await Rsvp.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'RSVP not found' });
    res.json({ success: true, message: 'RSVP deleted' });
  } catch (e) { next(e); }
};
