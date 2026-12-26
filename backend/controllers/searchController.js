const Event = require('../models/Event');
const News = require('../models/News');
const Ministry = require('../models/Ministry');
const Project = require('../models/Project');
const Sermon = require('../models/Sermon');
const Doctrine = require('../models/Doctrine');

exports.search = async (req, res, next) => {
  try {
    const q = String(req.query.q || '').trim();
    if (q.length < 2) return res.json({ success: true, items: [] });
    const rx = { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
    const limit = 5;
    const [events, news, ministries, projects, sermons, doctrine] = await Promise.all([
      Event.find({ status: { $ne: 'cancelled' }, $or: [{ title: rx }, { description: rx }, { location: rx }] }).limit(limit).select('title eventDate location'),
      News.find({ isPublished: true, $or: [{ title: rx }, { content: rx }, { excerpt: rx }] }).limit(limit).select('title slug category publishedAt'),
      Ministry.find({ status: 'published', $or: [{ name: rx }, { description: rx }] }).limit(limit).select('name description'),
      Project.find({ $or: [{ title: rx }, { description: rx }, { category: rx }, { location: rx }] }).limit(limit).select('title category status location'),
      Sermon.find({ isPublished: true, $or: [{ title: rx }, { speaker: rx }, { series: rx }, { scripture: rx }] }).limit(limit).select('title speaker series scripture'),
      Doctrine.find({ isPublished: true, $or: [{ title: rx }, { content: rx }] }).limit(limit).select('title sectionNumber'),
    ]);
    const items = [
      ...events.map((x) => ({ type: 'Event', title: x.title, subtitle: x.location, to: `/events/${x._id}` })),
      ...news.map((x) => ({ type: 'News', title: x.title, subtitle: x.category, to: `/news/${x.slug || x._id}` })),
      ...ministries.map((x) => ({ type: 'Ministry', title: x.name, subtitle: '', to: '/ministries' })),
      ...projects.map((x) => ({ type: 'Project', title: x.title, subtitle: x.category, to: '/projects' })),
      ...sermons.map((x) => ({ type: 'Sermon', title: x.title, subtitle: x.speaker, to: '/sermons' })),
      ...doctrine.map((x) => ({ type: 'Belief', title: x.title, subtitle: '', to: '/doctrine' })),
    ];
    res.json({ success: true, items });
  } catch (e) { next(e); }
};
