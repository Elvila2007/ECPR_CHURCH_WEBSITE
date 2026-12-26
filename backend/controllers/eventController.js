const Event = require('../models/Event');
const { uploadToCloudinary } = require('../utils/uploadHelper');

exports.list = async (req, res, next) => {
  try {
    const { status, search = '', upcoming, past, page = 1, limit = 50 } = req.query;
    const q = {};
    if (status) q.status = status;
    if (upcoming === 'true') { q.eventDate = { $gte: new Date() }; q.status = { $ne: 'cancelled' }; }
    if (past === 'true') { q.eventDate = { $lt: new Date() }; }
    if (search) q.$or = [{ title: { $regex: search, $options: 'i' } }, { location: { $regex: search, $options: 'i' } }];
    const skip = (Number(page)-1)*Number(limit);
    const sort = upcoming === 'true' ? { eventDate: 1 } : { eventDate: -1 };
    const [items,total] = await Promise.all([
      Event.find(q).sort(sort).skip(skip).limit(Number(limit)),
      Event.countDocuments(q)
    ]);
    res.json({ success: true, items, total, page: Number(page), pages: Math.ceil(total/Number(limit)) });
  } catch (e) { next(e); }
};
exports.get = async (req, res, next) => {
  try { const item = await Event.findById(req.params.id); if(!item) return res.status(404).json({success:false,message:'Event not found'}); res.json({success:true,item}); } catch(e){next(e);} 
};
exports.create = async (req, res, next) => {
  try {
    const data = { ...req.body };
    if (req.file) { const up = await uploadToCloudinary(req.file.buffer, 'events', 'image'); data.image = up.secure_url; }
    const item = await Event.create(data);
    res.status(201).json({ success: true, item });
  } catch (e) { next(e); }
};
exports.update = async (req, res, next) => {
  try {
    const data = { ...req.body };
    if (req.file) { const up = await uploadToCloudinary(req.file.buffer, 'events', 'image'); data.image = up.secure_url; }
    const item = await Event.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true });
    if(!item) return res.status(404).json({success:false,message:'Event not found'});
    res.json({ success: true, item });
  } catch (e) { next(e); }
};
exports.remove = async (req, res, next) => {
  try { const item = await Event.findByIdAndDelete(req.params.id); if(!item) return res.status(404).json({success:false,message:'Event not found'}); res.json({success:true,message:'Event deleted'}); } catch(e){next(e);} 
};
