const Event = require('../models/Event');
const News = require('../models/News');
const Ministry = require('../models/Ministry');
const Project = require('../models/Project');
const ContactMessage = require('../models/ContactMessage');
const PrayerRequest = require('../models/PrayerRequest');
const Donation = require('../models/Donation');
const User = require('../models/User');
const Rsvp = require('../models/Rsvp');
const Sermon = require('../models/Sermon');
const Campaign = require('../models/Campaign');
const NewsletterSubscriber = require('../models/NewsletterSubscriber');

exports.getStats = async (req, res, next) => {
  try {
    const [
      totalEvents,
      totalPublishedNews,
      totalMinistries,
      totalProjects,
      totalMessages,
      totalPrayerRequests,
      totalDonations,
      totalAdmins,
      recentMessages,
      recentPrayers,
      donationsByStatus,
      projectsByStatus,
      eventsByMonth,
      totalRsvps,
      totalSermons,
      totalSubscribers,
      totalCampaigns,
      donationsByMonth,
      donationsByMethod
    ] = await Promise.all([
      Event.countDocuments(),
      News.countDocuments({ isPublished: true }),
      Ministry.countDocuments(),
      Project.countDocuments(),
      ContactMessage.countDocuments(),
      PrayerRequest.countDocuments(),
      Donation.countDocuments(),
      User.countDocuments(),
      ContactMessage.find().sort({ createdAt: -1 }).limit(5),
      PrayerRequest.find().sort({ createdAt: -1 }).limit(5),
      Donation.aggregate([{ $group: { _id: '$paymentStatus', count: { $sum: 1 }, amount: { $sum: '$amount' } } }]),
      Project.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Event.aggregate([
        { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$eventDate' } }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
        { $limit: 12 }
      ]),
      Rsvp.countDocuments(),
      Sermon.countDocuments(),
      NewsletterSubscriber.countDocuments({ isSubscribed: true }),
      Campaign.countDocuments({ isActive: true }),
      Donation.aggregate([
        { $match: { paymentStatus: 'received' } },
        { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$donationDate' } }, amount: { $sum: '$amount' }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
        { $limit: 12 }
      ]),
      Donation.aggregate([
        { $group: { _id: '$paymentMethod', amount: { $sum: '$amount' }, count: { $sum: 1 } } },
        { $sort: { amount: -1 } }
      ])
    ]);

    res.json({
      success: true,
      stats: {
        totalEvents,
        totalPublishedNews,
        totalMinistries,
        totalProjects,
        totalMessages,
        totalPrayerRequests,
        totalDonations,
        totalAdmins,
        totalRsvps,
        totalSermons,
        totalSubscribers,
        totalCampaigns,
      },
      recent: { messages: recentMessages, prayerRequests: recentPrayers },
      charts: {
        donationsByStatus: donationsByStatus.map(d => ({ name: d._id || 'unknown', count: d.count, amount: d.amount })),
        projectsByStatus: projectsByStatus.map(p => ({ name: p._id || 'unknown', count: p.count })),
        eventsByMonth: eventsByMonth.map(e => ({ month: e._id, count: e.count })),
        donationsByMonth: donationsByMonth.map(d => ({ month: d._id, amount: d.amount, count: d.count })),
        donationsByMethod: donationsByMethod.filter(d => d._id).map(d => ({ name: d._id, amount: d.amount, count: d.count })),
      }
    });
  } catch (e) { next(e); }
};
