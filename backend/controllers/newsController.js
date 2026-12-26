const News = require('../models/News');
const { generateUniqueSlug } = require('../utils/slugGenerator');
const { uploadToCloudinary } = require('../utils/uploadHelper');

exports.list = async (req, res, next) => {
  try {
    const { published, category, search = '', page = 1, limit = 20 } = req.query;
    const q = {};
    if (published === 'true') q.isPublished = true;
    if (published === 'false') q.isPublished = false;
    if (category) q.category = category;
    if (search) q.$or = [{ title: { $regex: search, $options: 'i' } }, { content: { $regex: search, $options: 'i' } }];
    const skip = (Number(page)-1)*Number(limit);
    const [items,total] = await Promise.all([
      News.find(q).populate('author', 'fullName').sort({ publishedAt: -1, createdAt: -1 }).skip(skip).limit(Number(limit)),
      News.countDocuments(q)
    ]);
    res.json({ success: true, items, total, page: Number(page), pages: Math.ceil(total/Number(limit)) });
  } catch (e) { next(e); }
};
exports.get = async (req, res, next) => {
  try {
    const { id } = req.params;
    const item = await News.findOne({ $or: [{ _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }, { slug: id }] }).populate('author', 'fullName');
    if(!item) return res.status(404).json({success:false,message:'News article not found'});
    res.json({success:true,item});
  } catch(e){next(e);} 
};
exports.create = async (req, res, next) => {
  try {
    const data = { ...req.body, author: req.user._id };
    data.slug = await generateUniqueSlug(News, data.title);
    if (data.isPublished === 'true' || data.isPublished === true) { data.isPublished = true; data.publishedAt = data.publishedAt || new Date(); }
    else { data.isPublished = false; data.publishedAt = null; }
    if (req.file) { const up = await uploadToCloudinary(req.file.buffer, 'news', 'image'); data.featuredImage = up.secure_url; }
    const item = await News.create(data);
    res.status(201).json({ success: true, item });
  } catch (e) { next(e); }
};
exports.update = async (req, res, next) => {
  try {
    const existing = await News.findById(req.params.id);
    if(!existing) return res.status(404).json({success:false,message:'News article not found'});
    const data = { ...req.body };
    if (data.title && data.title !== existing.title) data.slug = await generateUniqueSlug(News, data.title, existing._id);
    if (data.isPublished !== undefined) {
      const pub = data.isPublished === 'true' || data.isPublished === true;
      data.isPublished = pub;
      if (pub && !existing.publishedAt) data.publishedAt = new Date();
      if (!pub) data.publishedAt = null;
    }
    if (req.file) { const up = await uploadToCloudinary(req.file.buffer, 'news', 'image'); data.featuredImage = up.secure_url; }
    Object.assign(existing, data);
    await existing.save();
    res.json({ success: true, item: existing });
  } catch (e) { next(e); }
};
exports.remove = async (req, res, next) => {
  try { const item = await News.findByIdAndDelete(req.params.id); if(!item) return res.status(404).json({success:false,message:'News article not found'}); res.json({success:true,message:'News article deleted'}); } catch(e){next(e);} 
};
