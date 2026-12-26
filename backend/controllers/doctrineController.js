const Doctrine = require('../models/Doctrine');

exports.listDoctrine = async (req, res, next) => {
  try {
    const { language, published } = req.query;
    const q = {};
    if (language) q.language = language;
    if (published === 'true') q.isPublished = true;
    if (published === 'false') q.isPublished = false;
    const items = await Doctrine.find(q).sort({ displayOrder: 1, sectionNumber: 1, createdAt: 1 });
    res.json({ success: true, items });
  } catch (error) { next(error); }
};

exports.getDoctrine = async (req, res, next) => {
  try {
    const item = await Doctrine.findById(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Doctrine section not found' });
    res.json({ success: true, item });
  } catch (error) { next(error); }
};

exports.createDoctrine = async (req, res, next) => {
  try {
    const item = await Doctrine.create(req.body);
    res.status(201).json({ success: true, item });
  } catch (error) { next(error); }
};

exports.updateDoctrine = async (req, res, next) => {
  try {
    const item = await Doctrine.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!item) return res.status(404).json({ success: false, message: 'Doctrine section not found' });
    res.json({ success: true, item });
  } catch (error) { next(error); }
};

exports.deleteDoctrine = async (req, res, next) => {
  try {
    const item = await Doctrine.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Doctrine section not found' });
    res.json({ success: true, message: 'Doctrine section deleted' });
  } catch (error) { next(error); }
};
