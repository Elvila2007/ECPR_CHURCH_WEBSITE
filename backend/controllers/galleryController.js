const Gallery = require('../models/Gallery');
const { uploadMedia } = require('../utils/uploadToCloudinary');

exports.list = async (req, res, next) => {
  try {
    const { mediaType, category, page = 1, limit = 24 } = req.query;
    const q = {};
    if (mediaType) q.mediaType = mediaType;
    if (category) q.category = category;
    const skip = (Number(page)-1)*Number(limit);
    const [items,total] = await Promise.all([
      Gallery.find(q).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      Gallery.countDocuments(q)
    ]);
    res.json({ success: true, items, total, page: Number(page), pages: Math.ceil(total/Number(limit)) });
  } catch (e) { next(e); }
};
exports.get = async (req, res, next) => {
  try { const item = await Gallery.findById(req.params.id); if(!item) return res.status(404).json({success:false,message:'Media item not found'}); res.json({success:true,item}); } catch(e){next(e);} 
};
exports.create = async (req, res, next) => {
  try {
    const data = { ...req.body, uploadedBy: req.user._id };
    if (req.file) {
      const resourceType = data.mediaType === 'video' ? 'video' : 'image';
      const up = await uploadMedia(req.file.buffer, req.file.originalname, 'gallery', resourceType);
      data.mediaUrl = up.url;
      data.publicId = up.publicId;
      if (!data.mediaType) data.mediaType = resourceType;
    }
    if (!data.mediaUrl) return res.status(400).json({ success: false, message: 'Media file or URL is required' });
    const item = await Gallery.create(data);
    res.status(201).json({ success: true, item });
  } catch (e) { next(e); }
};
exports.update = async (req, res, next) => {
  try {
    const existing = await Gallery.findById(req.params.id);
    if(!existing) return res.status(404).json({success:false,message:'Media item not found'});
    const data = { ...req.body };
    if (req.file) {
      const resourceType = (data.mediaType || existing.mediaType) === 'video' ? 'video' : 'image';
      const up = await uploadMedia(req.file.buffer, req.file.originalname, 'gallery', resourceType);
      data.mediaUrl = up.url;
      data.publicId = up.publicId;
    }
    Object.assign(existing, data);
    await existing.save();
    res.json({ success: true, item: existing });
  } catch (e) { next(e); }
};
exports.remove = async (req, res, next) => {
  try { const item = await Gallery.findByIdAndDelete(req.params.id); if(!item) return res.status(404).json({success:false,message:'Media item not found'}); res.json({success:true,message:'Media item deleted'}); } catch(e){next(e);} 
};
