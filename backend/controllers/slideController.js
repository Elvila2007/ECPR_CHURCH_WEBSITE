const SiteSlide = require('../models/SiteSlide');

exports.list = async (req, res, next) => {
  try {
    const q = req.query.active === 'true' ? { isActive: true } : {};
    const items = await SiteSlide.find(q).sort({ displayOrder: 1, createdAt: 1 });
    res.json({ success: true, items });
  } catch (e) { next(e); }
};
exports.create = async (req, res, next) => {
  try { const item = await SiteSlide.create(req.body); res.status(201).json({ success: true, item }); } catch (e) { next(e); }
};
exports.update = async (req, res, next) => {
  try {
    const item = await SiteSlide.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!item) return res.status(404).json({ success: false, message: 'Slide not found' });
    res.json({ success: true, item });
  } catch (e) { next(e); }
};
exports.remove = async (req, res, next) => {
  try {
    const item = await SiteSlide.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Slide not found' });
    res.json({ success: true, message: 'Slide deleted' });
  } catch (e) { next(e); }
};
