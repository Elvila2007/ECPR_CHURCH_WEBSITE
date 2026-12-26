const Partner = require('../models/Partner');
const { uploadToCloudinary } = require('../utils/uploadHelper');

exports.list = async (req, res, next) => {
  try {
    const { active } = req.query;
    const q = {};
    if (active === 'true') q.isActive = true;
    const items = await Partner.find(q).sort({ createdAt: -1 });
    res.json({ success: true, items });
  } catch (e) { next(e); }
};
exports.get = async (req, res, next) => {
  try { const item = await Partner.findById(req.params.id); if(!item) return res.status(404).json({success:false,message:'Partner not found'}); res.json({success:true,item}); } catch(e){next(e);} 
};
exports.create = async (req, res, next) => {
  try {
    const data = { ...req.body };
    if (data.isActive !== undefined) data.isActive = data.isActive === 'true' || data.isActive === true;
    if (req.file) { const up = await uploadToCloudinary(req.file.buffer, 'partners', 'image'); data.logo = up.secure_url; }
    const item = await Partner.create(data);
    res.status(201).json({ success: true, item });
  } catch (e) { next(e); }
};
exports.update = async (req, res, next) => {
  try {
    const data = { ...req.body };
    if (data.isActive !== undefined) data.isActive = data.isActive === 'true' || data.isActive === true;
    if (req.file) { const up = await uploadToCloudinary(req.file.buffer, 'partners', 'image'); data.logo = up.secure_url; }
    const item = await Partner.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true });
    if(!item) return res.status(404).json({success:false,message:'Partner not found'});
    res.json({ success: true, item });
  } catch (e) { next(e); }
};
exports.remove = async (req, res, next) => {
  try { const item = await Partner.findByIdAndDelete(req.params.id); if(!item) return res.status(404).json({success:false,message:'Partner not found'}); res.json({success:true,message:'Partner deleted'}); } catch(e){next(e);} 
};
