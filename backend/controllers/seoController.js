const Event = require('../models/Event');
const News = require('../models/News');
const Sermon = require('../models/Sermon');

const STATIC_ROUTES = [
  '/', '/about', '/doctrine', '/leadership', '/ministries', '/projects',
  '/events', '/news', '/gallery', '/partners', '/contact', '/prayer-request',
  '/donate', '/sermons', '/impact', '/portal',
];

exports.sitemap = async (req, res, next) => {
  try {
    const base = (process.env.CLIENT_URL || 'http://localhost:5173').replace(/\/$/, '');
    const [events, news, sermons] = await Promise.all([
      Event.find({ status: { $ne: 'cancelled' } }).select('_id updatedAt'),
      News.find({ isPublished: true }).select('slug updatedAt'),
      Sermon.find({ isPublished: true }).select('_id updatedAt'),
    ]);
    const urls = [
      ...STATIC_ROUTES.map((path) => ({ loc: `${base}${path}`, lastmod: new Date().toISOString().slice(0, 10) })),
      ...events.map((e) => ({ loc: `${base}/events/${e._id}`, lastmod: new Date(e.updatedAt).toISOString().slice(0, 10) })),
      ...news.map((n) => ({ loc: `${base}/news/${n.slug || n._id}`, lastmod: new Date(n.updatedAt).toISOString().slice(0, 10) })),
      ...sermons.map((s) => ({ loc: `${base}/sermons?id=${s._id}`, lastmod: new Date(s.updatedAt).toISOString().slice(0, 10) })),
    ];
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${u.loc}</loc><lastmod>${u.lastmod}</lastmod></url>`).join('\n')}\n</urlset>`;
    res.type('application/xml').send(xml);
  } catch (e) { next(e); }
};
