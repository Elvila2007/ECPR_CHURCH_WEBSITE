const Sermon = require('../models/Sermon');
const { uploadToCloudinary } = require('../utils/uploadHelper');

exports.list = async (req, res, next) => {
  try {
    const { published, isPublished, search = '', series, speaker, limit = 50, page = 1 } = req.query;
    const q = {};
    if (published === 'true' || isPublished === 'true') q.isPublished = true;
    if (published === 'false' || isPublished === 'false') q.isPublished = false;
    if (series) q.series = series;
    if (speaker) q.speaker = speaker;
    if (search) q.$or = [{ title: { $regex: search, $options: 'i' } }, { scripture: { $regex: search, $options: 'i' } }, { speaker: { $regex: search, $options: 'i' } }, { series: { $regex: search, $options: 'i' } }];
    const skip = (Number(page) - 1) * Number(limit);
    const [items, total] = await Promise.all([
      Sermon.find(q).sort({ preachedAt: -1, createdAt: -1 }).skip(skip).limit(Number(limit)),
      Sermon.countDocuments(q),
    ]);
    res.json({ success: true, items, total, page: Number(page), pages: Math.ceil(total / Number(limit)) });
  } catch (e) { next(e); }
};

exports.facets = async (req, res, next) => {
  try {
    const [series, speakers] = await Promise.all([
      Sermon.distinct('series', { isPublished: true }),
      Sermon.distinct('speaker', { isPublished: true }),
    ]);
    res.json({ success: true, items: { series: series.filter(Boolean).sort(), speakers: speakers.filter(Boolean).sort() } });
  } catch (e) { next(e); }
};

exports.get = async (req, res, next) => {
  try {
    const item = await Sermon.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } }, { new: true });
    if (!item) return res.status(404).json({ success: false, message: 'Sermon not found' });
    res.json({ success: true, item });
  } catch (e) { next(e); }
};

exports.create = async (req, res, next) => {
  try {
    if (req.file) {
      const up = await uploadToCloudinary(req.file.buffer, 'sermons', req.file.mimetype.startsWith('audio') ? 'video' : 'image');
      req.body.thumbnail = up.secure_url;
    }
    const item = await Sermon.create(req.body);
    res.status(201).json({ success: true, item });
  } catch (e) { next(e); }
};

exports.update = async (req, res, next) => {
  try {
    if (req.file) {
      const up = await uploadToCloudinary(req.file.buffer, 'sermons', 'image');
      req.body.thumbnail = up.secure_url;
    }
    const item = await Sermon.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!item) return res.status(404).json({ success: false, message: 'Sermon not found' });
    res.json({ success: true, item });
  } catch (e) { next(e); }
};

exports.remove = async (req, res, next) => {
  try {
    const item = await Sermon.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Sermon not found' });
    res.json({ success: true, message: 'Sermon deleted' });
  } catch (e) { next(e); }
};
