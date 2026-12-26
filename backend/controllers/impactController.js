const Project = require('../models/Project');
const Donation = require('../models/Donation');
const Rsvp = require('../models/Rsvp');
const Sermon = require('../models/Sermon');
const Ministry = require('../models/Ministry');

exports.publicImpact = async (req, res, next) => {
  try {
    const [projects, totals, rsvpCount, sermonCount, ministryCount] = await Promise.all([
      Project.find().sort({ createdAt: -1 }),
      Donation.aggregate([{ $match: { paymentStatus: 'received' } }, { $group: { _id: null, amount: { $sum: '$amount' }, count: { $sum: 1 } } }]),
      Rsvp.aggregate([{ $group: { _id: null, attendees: { $sum: '$guests' } } }]),
      Sermon.countDocuments({ isPublished: true }),
      Ministry.countDocuments({ status: 'published' }),
    ]);
    const beneficiaries = projects.reduce((sum, p) => sum + (Number(p.beneficiariesCount) || 0), 0);
    const budget = projects.reduce((sum, p) => sum + (Number(p.budget) || 0), 0);
    const spent = projects.reduce((sum, p) => sum + (Number(p.spent) || 0), 0);
    res.json({
      success: true,
      items: projects,
      summary: {
        projects: projects.length,
        activeProjects: projects.filter((p) => p.status === 'ongoing').length,
        completedProjects: projects.filter((p) => p.status === 'completed').length,
        beneficiaries,
        budget,
        spent,
        amountReceived: totals[0]?.amount || 0,
        donationCount: totals[0]?.count || 0,
        eventAttendees: rsvpCount[0]?.attendees || 0,
        sermons: sermonCount,
        ministries: ministryCount,
      },
    });
  } catch (e) { next(e); }
};
