const NewsletterSubscriber = require('../models/NewsletterSubscriber');

exports.subscribe = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ success: false, message: 'Email is required' });
    const existing = await NewsletterSubscriber.findOne({ email: email.toLowerCase() });
    if (existing) {
      if (!existing.isSubscribed) { existing.isSubscribed = true; existing.subscribedAt = new Date(); await existing.save(); }
      return res.json({ success: true, message: 'Subscribed successfully' });
    }
    await NewsletterSubscriber.create({ email });
    res.status(201).json({ success: true, message: 'Subscribed successfully' });
  } catch (e) { next(e); }
};
exports.list = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, subscribed } = req.query;
    const q = {};
    if (subscribed === 'true') q.isSubscribed = true;
    if (subscribed === 'false') q.isSubscribed = false;
    const skip = (Number(page)-1)*Number(limit);
    const [items,total] = await Promise.all([
      NewsletterSubscriber.find(q).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      NewsletterSubscriber.countDocuments(q)
    ]);
    res.json({ success: true, items, total, page: Number(page), pages: Math.ceil(total/Number(limit)) });
  } catch (e) { next(e); }
};
exports.remove = async (req, res, next) => {
  try { const item = await NewsletterSubscriber.findByIdAndDelete(req.params.id); if(!item) return res.status(404).json({success:false,message:'Subscriber not found'}); res.json({success:true,message:'Subscriber deleted'}); } catch(e){next(e);} 
};
