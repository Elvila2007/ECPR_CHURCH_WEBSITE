const Donation = require('../models/Donation');

exports.list = async (req, res, next) => {
  try {
    const { status, search = '', page = 1, limit = 20 } = req.query;
    const q = {};
    if (status) q.paymentStatus = status;
    if (search) q.$or = [{ donorName: { $regex: search, $options: 'i' } }, { campaign: { $regex: search, $options: 'i' } }, { transactionReference: { $regex: search, $options: 'i' } }];
    const skip = (Number(page)-1)*Number(limit);
    const [items,total] = await Promise.all([
      Donation.find(q).sort({ donationDate: -1, createdAt: -1 }).skip(skip).limit(Number(limit)),
      Donation.countDocuments(q)
    ]);
    res.json({ success: true, items, total, page: Number(page), pages: Math.ceil(total/Number(limit)) });
  } catch (e) { next(e); }
};
exports.get = async (req, res, next) => {
  try { const item = await Donation.findById(req.params.id); if(!item) return res.status(404).json({success:false,message:'Donation record not found'}); res.json({success:true,item}); } catch(e){next(e);} 
};
exports.create = async (req, res, next) => {
  try {
    const data = { ...req.body };
    if (data.amount !== undefined) data.amount = Number(data.amount);
    const item = await Donation.create(data);
    res.status(201).json({ success: true, item });
  } catch (e) { next(e); }
};
exports.update = async (req, res, next) => {
  try {
    const data = { ...req.body };
    if (data.amount !== undefined) data.amount = Number(data.amount);
    const item = await Donation.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true });
    if(!item) return res.status(404).json({success:false,message:'Donation record not found'});
    res.json({ success: true, item });
  } catch (e) { next(e); }
};
exports.remove = async (req, res, next) => {
  try { const item = await Donation.findByIdAndDelete(req.params.id); if(!item) return res.status(404).json({success:false,message:'Donation record not found'}); res.json({success:true,message:'Donation record deleted'}); } catch(e){next(e);} 
};
exports.publicSummary = async (req, res, next) => {
  try {
    const campaigns = await Donation.aggregate([
      { $match: { paymentStatus: 'received' } },
      { $group: { _id: '$campaign', amountReceived: { $sum: '$amount' }, count: { $sum: 1 } } },
      { $sort: { amountReceived: -1 } }
    ]);
    res.json({ success: true, items: campaigns.map(c => ({ campaign: c._id, amountReceived: c.amountReceived, count: c.count })) });
  } catch (e) { next(e); }
};
