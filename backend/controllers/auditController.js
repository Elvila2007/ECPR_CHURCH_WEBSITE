const AuditLog = require('../models/AuditLog');

exports.list = async (req, res, next) => {
  try {
    const { page = 1, limit = 50, resource } = req.query;
    const q = resource ? { resource } : {};
    const skip = (Number(page) - 1) * Number(limit);
    const [items, total] = await Promise.all([
      AuditLog.find(q).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      AuditLog.countDocuments(q),
    ]);
    res.json({ success: true, items, total, page: Number(page), pages: Math.ceil(total / Number(limit)) });
  } catch (e) { next(e); }
};
