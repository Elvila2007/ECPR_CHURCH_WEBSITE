const Project = require('../models/Project');
const { uploadToCloudinary } = require('../utils/uploadHelper');

exports.list = async (req, res, next) => {
  try {
    const { status, category, search = '', page = 1, limit = 50 } = req.query;
    const q = {};
    if (status) q.status = status;
    if (category) q.category = category;
    if (search) q.$or = [{ title: { $regex: search, $options: 'i' } }, { description: { $regex: search, $options: 'i' } }];
    const skip = (Number(page)-1)*Number(limit);
    const [items,total] = await Promise.all([
      Project.find(q).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      Project.countDocuments(q)
    ]);
    res.json({ success: true, items, total, page: Number(page), pages: Math.ceil(total/Number(limit)) });
  } catch (e) { next(e); }
};
exports.get = async (req, res, next) => {
  try { const item = await Project.findById(req.params.id); if(!item) return res.status(404).json({success:false,message:'Project not found'}); res.json({success:true,item}); } catch(e){next(e);} 
};
exports.create = async (req, res, next) => {
  try {
    const data = { ...req.body };
    if (data.startDate === '') data.startDate = null;
    if (data.endDate === '') data.endDate = null;
    if (req.file) { const up = await uploadToCloudinary(req.file.buffer, 'projects', 'image'); data.image = up.secure_url; }
    const item = await Project.create(data);
    res.status(201).json({ success: true, item });
  } catch (e) { next(e); }
};
exports.update = async (req, res, next) => {
  try {
    const data = { ...req.body };
    if (data.startDate === '') data.startDate = null;
    if (data.endDate === '') data.endDate = null;
    if (req.file) { const up = await uploadToCloudinary(req.file.buffer, 'projects', 'image'); data.image = up.secure_url; }
    const item = await Project.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true });
    if(!item) return res.status(404).json({success:false,message:'Project not found'});
    res.json({ success: true, item });
  } catch (e) { next(e); }
};
exports.remove = async (req, res, next) => {
  try { const item = await Project.findByIdAndDelete(req.params.id); if(!item) return res.status(404).json({success:false,message:'Project not found'}); res.json({success:true,message:'Project deleted'}); } catch(e){next(e);} 
};
