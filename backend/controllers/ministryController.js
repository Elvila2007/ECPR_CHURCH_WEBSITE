const Ministry = require('../models/Ministry');
const { uploadToCloudinary } = require('../utils/uploadHelper');

exports.list = async (req, res, next) => {
  try {
    const { status, search = '', page = 1, limit = 50 } = req.query;
    const q = {};
    if (status) q.status = status;
    if (search) q.name = { $regex: search, $options: 'i' };
    const skip = (Number(page)-1)*Number(limit);
    const [items,total] = await Promise.all([
      Ministry.find(q).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      Ministry.countDocuments(q)
    ]);
    res.json({ success: true, items, total, page: Number(page), pages: Math.ceil(total/Number(limit)) });
  } catch (e) { next(e); }
};
exports.get = async (req, res, next) => {
  try { const item = await Ministry.findById(req.params.id); if(!item) return res.status(404).json({success:false,message:'Ministry not found'}); res.json({success:true,item}); } catch(e){next(e);} 
};
exports.create = async (req, res, next) => {
  try {
    const data = { ...req.body };
    if (typeof data.activities === 'string') data.activities = data.activities.split(',').map(s=>s.trim()).filter(Boolean);
    if (req.file) { const up = await uploadToCloudinary(req.file.buffer, 'ministries', 'image'); data.image = up.secure_url; }
    const item = await Ministry.create(data);
    res.status(201).json({ success: true, item });
  } catch (e) { next(e); }
};
exports.update = async (req, res, next) => {
  try {
    const data = { ...req.body };
    if (typeof data.activities === 'string') data.activities = data.activities.split(',').map(s=>s.trim()).filter(Boolean);
    if (req.file) { const up = await uploadToCloudinary(req.file.buffer, 'ministries', 'image'); data.image = up.secure_url; }
    const item = await Ministry.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true });
    if(!item) return res.status(404).json({success:false,message:'Ministry not found'});
    res.json({ success: true, item });
  } catch (e) { next(e); }
};
exports.remove = async (req, res, next) => {
  try { const item = await Ministry.findByIdAndDelete(req.params.id); if(!item) return res.status(404).json({success:false,message:'Ministry not found'}); res.json({success:true,message:'Ministry deleted'}); } catch(e){next(e);} 
};
