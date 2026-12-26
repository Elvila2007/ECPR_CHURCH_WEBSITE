const Campaign = require('../models/Campaign');

exports.list = async (req, res, next) => {
  try {
    const { active } = req.query;
    const q = active === 'true' ? { isActive: true } : {};
    const items = await Campaign.find(q).sort({ createdAt: -1 });
    res.json({ success: true, items });
  } catch (e) { next(e); }
};
exports.create = async (req, res, next) => {
  try {
    const data = { ...req.body };
    if (data.goalAmount !== undefined) data.goalAmount = Number(data.goalAmount);
    const item = await Campaign.create(data);
    res.status(201).json({ success: true, item });
  } catch (e) { next(e); }
};
exports.update = async (req, res, next) => {
  try {
    const data = { ...req.body };
    if (data.goalAmount !== undefined) data.goalAmount = Number(data.goalAmount);
    const item = await Campaign.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true });
    if (!item) return res.status(404).json({ success: false, message: 'Campaign not found' });
    res.json({ success: true, item });
  } catch (e) { next(e); }
};
exports.remove = async (req, res, next) => {
  try {
    const item = await Campaign.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Campaign not found' });
    res.json({ success: true, message: 'Campaign deleted' });
  } catch (e) { next(e); }
};
