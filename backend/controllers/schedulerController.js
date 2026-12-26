const ScheduledPublish = require('../models/ScheduledPublish');
const News = require('../models/News');
const Event = require('../models/Event');
const Sermon = require('../models/Sermon');
const { generateUniqueSlug } = require('../utils/slugGenerator');

const applyPayload = async (job) => {
  const data = { ...job.payload };
  if (job.target === 'news') {
    data.slug = await generateUniqueSlug(News, data.title);
    data.isPublished = true;
    data.publishedAt = new Date();
    return News.create(data);
  }
  if (job.target === 'event') return Event.create(data);
  return Sermon.create(data);
};

exports.runDue = async () => {
  const due = await ScheduledPublish.find({ status: 'scheduled', publishAt: { $lte: new Date() } });
  for (const job of due) {
    try {
      const created = await applyPayload(job);
      job.status = 'published';
      job.resultId = String(created._id);
      await job.save();
    } catch (error) {
      console.error('Scheduled publish failed:', job.title, error.message);
      job.status = 'cancelled';
      await job.save();
    }
  }
  return due.length;
};

exports.list = async (req, res, next) => {
  try {
    await exports.runDue();
    const items = await ScheduledPublish.find().sort({ publishAt: 1 });
    res.json({ success: true, items });
  } catch (e) { next(e); }
};
exports.create = async (req, res, next) => {
  try {
    const item = await ScheduledPublish.create({ ...req.body, createdBy: req.user?._id });
    res.status(201).json({ success: true, item });
  } catch (e) { next(e); }
};
exports.update = async (req, res, next) => {
  try {
    const item = await ScheduledPublish.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!item) return res.status(404).json({ success: false, message: 'Scheduled item not found' });
    res.json({ success: true, item });
  } catch (e) { next(e); }
};
exports.remove = async (req, res, next) => {
  try {
    const item = await ScheduledPublish.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Scheduled item not found' });
    res.json({ success: true, message: 'Scheduled item deleted' });
  } catch (e) { next(e); }
};
