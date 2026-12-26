const User = require('../models/User');

exports.getUsers = async (req, res, next) => {
  try {
    const { search = '', role, page = 1, limit = 10 } = req.query;
    const q = {};
    if (search) q.$or = [{ fullName: { $regex: search, $options: 'i' } }, { email: { $regex: search, $options: 'i' } }];
    if (role) q.role = role;
    const skip = (Number(page) - 1) * Number(limit);
    const [items, total] = await Promise.all([
      User.find(q).select('-password').sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      User.countDocuments(q),
    ]);
    res.json({ success: true, items, total, page: Number(page), pages: Math.ceil(total / Number(limit)) });
  } catch (error) { next(error); }
};

exports.getUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, item: user });
  } catch (error) { next(error); }
};

exports.updateUser = async (req, res, next) => {
  try {
    const { fullName, role, isActive } = req.body;
    const target = await User.findById(req.params.id);
    if (!target) return res.status(404).json({ success: false, message: 'User not found' });
    if (target.role === 'superadmin' && req.user.role !== 'superadmin') {
      return res.status(403).json({ success: false, message: 'Cannot modify superadmin' });
    }
    if (fullName !== undefined) target.fullName = fullName;
    if (isActive !== undefined) target.isActive = isActive;
    if (role !== undefined) {
      if (req.user.role !== 'superadmin') return res.status(403).json({ success: false, message: 'Only superadmin can change roles' });
      if (!['admin', 'editor', 'superadmin'].includes(role)) return res.status(400).json({ success: false, message: 'Invalid role' });
      if (target.role === 'superadmin' && role !== 'superadmin') {
        const count = await User.countDocuments({ role: 'superadmin', isActive: true });
        if (count <= 1) return res.status(400).json({ success: false, message: 'Cannot demote the last active superadmin' });
      }
      target.role = role;
    }
    await target.save();
    res.json({ success: true, item: target.toSafeObject() });
  } catch (error) { next(error); }
};

exports.deleteUser = async (req, res, next) => {
  try {
    const target = await User.findById(req.params.id);
    if (!target) return res.status(404).json({ success: false, message: 'User not found' });
    if (target._id.equals(req.user._id)) return res.status(400).json({ success: false, message: 'Cannot delete your own account' });
    if (target.role === 'superadmin') {
      const count = await User.countDocuments({ role: 'superadmin' });
      if (count <= 1) return res.status(400).json({ success: false, message: 'Cannot delete the last superadmin' });
    }
    await target.deleteOne();
    res.json({ success: true, message: 'User deleted' });
  } catch (error) { next(error); }
};
