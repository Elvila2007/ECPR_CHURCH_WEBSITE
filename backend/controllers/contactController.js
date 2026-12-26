const ContactMessage = require('../models/ContactMessage');
const { notifyAdmin } = require('../utils/notifyAdmin');

exports.create = async (req, res, next) => {
  try {
    const item = await ContactMessage.create(req.body);
    await notifyAdmin({
      subject: 'New contact message',
      body: `${item.fullName || 'Visitor'} (${item.email || 'no email'}): ${item.subject || 'No subject'} — ${String(item.message || '').slice(0, 300)}`,
      label: 'Messages',
    });
    res.status(201).json({ success: true, message: 'Message received. Thank you for contacting ECPR.', item: { id: item._id } });
  } catch (e) { next(e); }
};
exports.list = async (req, res, next) => {
  try {
    const { status, search = '', page = 1, limit = 20 } = req.query;
    const q = {};
    if (status) q.status = status;
    if (search) q.$or = [{ fullName: { $regex: search, $options: 'i' } }, { email: { $regex: search, $options: 'i' } }, { subject: { $regex: search, $options: 'i' } }];
    const skip = (Number(page)-1)*Number(limit);
    const [items,total] = await Promise.all([
      ContactMessage.find(q).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      ContactMessage.countDocuments(q)
    ]);
    res.json({ success: true, items, total, page: Number(page), pages: Math.ceil(total/Number(limit)) });
  } catch (e) { next(e); }
};
exports.get = async (req, res, next) => {
  try { const item = await ContactMessage.findById(req.params.id); if(!item) return res.status(404).json({success:false,message:'Message not found'}); res.json({success:true,item}); } catch(e){next(e);} 
};
exports.update = async (req, res, next) => {
  try {
    const { status } = req.body;
    const item = await ContactMessage.findByIdAndUpdate(req.params.id, { status }, { new: true, runValidators: true });
    if(!item) return res.status(404).json({success:false,message:'Message not found'});
    res.json({ success: true, item });
  } catch (e) { next(e); }
};
exports.remove = async (req, res, next) => {
  try { const item = await ContactMessage.findByIdAndDelete(req.params.id); if(!item) return res.status(404).json({success:false,message:'Message not found'}); res.json({success:true,message:'Message deleted'}); } catch(e){next(e);} 
};
