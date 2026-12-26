const Leader = require('../models/Leader');
const { uploadToCloudinary } = require('../utils/uploadHelper');

const pick = (body) => {
  const allowed = ['fullName','position','biography','image','responsibilities','contactEmail','phone','displayOrder','isActive'];
  const out = {}; allowed.forEach(k => { if (body[k] !== undefined) out[k] = body[k]; });
  if (out.displayOrder !== undefined) out.displayOrder = Number(out.displayOrder);
  if (out.isActive !== undefined) out.isActive = out.isActive === 'true' || out.isActive === true;
  return out;
};

exports.list = async (req, res, next) => {
  try {
    const { active, search = '', page = 1, limit = 50 } = req.query;
    const q = {};
    if (active === 'true') q.isActive = true;
    if (search) q.$or = [{ fullName: { $regex: search, $options: 'i' } }, { position: { $regex: search, $options: 'i' } }];
    const skip = (Number(page)-1)*Number(limit);
    const [items,total] = await Promise.all([
      Leader.find(q).sort({ displayOrder: 1, createdAt: -1 }).skip(skip).limit(Number(limit)),
      Leader.countDocuments(q)
    ]);
    res.json({ success: true, items, total, page: Number(page), pages: Math.ceil(total/Number(limit)) });
  } catch (e) { next(e); }
};
exports.get = async (req, res, next) => {
  try { const item = await Leader.findById(req.params.id); if(!item) return res.status(404).json({success:false,message:'Leader not found'}); res.json({success:true,item}); } catch(e){next(e);} 
};
exports.create = async (req, res, next) => {
  try {
    const data = pick(req.body);
    if (req.file) { const up = await uploadToCloudinary(req.file.buffer, 'leaders', 'image'); data.image = up.secure_url; }
    const item = await Leader.create(data);
    res.status(201).json({ success: true, item });
  } catch (e) { next(e); }
};
exports.update = async (req, res, next) => {
  try {
    const data = pick(req.body);
    if (req.file) { const up = await uploadToCloudinary(req.file.buffer, 'leaders', 'image'); data.image = up.secure_url; }
    const item = await Leader.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true });
    if(!item) return res.status(404).json({success:false,message:'Leader not found'});
    res.json({ success: true, item });
  } catch (e) { next(e); }
};
exports.remove = async (req, res, next) => {
  try { const item = await Leader.findByIdAndDelete(req.params.id); if(!item) return res.status(404).json({success:false,message:'Leader not found'}); res.json({success:true,message:'Leader deleted'}); } catch(e){next(e);} 
};
