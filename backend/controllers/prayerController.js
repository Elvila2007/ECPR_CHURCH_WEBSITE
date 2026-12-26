const PrayerRequest = require('../models/PrayerRequest');
const { notifyAdmin } = require('../utils/notifyAdmin');

exports.create = async (req, res, next) => {
  try {
    const item = await PrayerRequest.create({ ...req.body, isPrivate: true });
    await notifyAdmin({
      subject: 'New private prayer request',
      body: `${item.fullName || 'Anonymous'} submitted a prayer request. Sign in to the admin portal to read and pray with them.`,
      label: 'Prayer',
    });
    res.status(201).json({ success: true, message: 'Prayer request received. We will keep it in prayer.', item: { id: item._id } });
  } catch (e) { next(e); }
};
exports.list = async (req, res, next) => {
  try {
    const { status, search = '', page = 1, limit = 20 } = req.query;
    const q = {};
    if (status) q.status = status;
    if (search) q.$or = [{ fullName: { $regex: search, $options: 'i' } }, { request: { $regex: search, $options: 'i' } }];
    const skip = (Number(page)-1)*Number(limit);
    const [items,total] = await Promise.all([
      PrayerRequest.find(q).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      PrayerRequest.countDocuments(q)
    ]);
    res.json({ success: true, items, total, page: Number(page), pages: Math.ceil(total/Number(limit)) });
  } catch (e) { next(e); }
};
exports.get = async (req, res, next) => {
  try { const item = await PrayerRequest.findById(req.params.id); if(!item) return res.status(404).json({success:false,message:'Prayer request not found'}); res.json({success:true,item}); } catch(e){next(e);} 
};
exports.update = async (req, res, next) => {
  try {
    const data = {};
    if (req.body.status) data.status = req.body.status;
    if (req.body.isPrivate !== undefined) data.isPrivate = req.body.isPrivate === true || req.body.isPrivate === 'true';
    const item = await PrayerRequest.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true });
    if(!item) return res.status(404).json({success:false,message:'Prayer request not found'});
    res.json({ success: true, item });
  } catch (e) { next(e); }
};
exports.remove = async (req, res, next) => {
  try { const item = await PrayerRequest.findByIdAndDelete(req.params.id); if(!item) return res.status(404).json({success:false,message:'Prayer request not found'}); res.json({success:true,message:'Prayer request deleted'}); } catch(e){next(e);} 
};
