const WebsiteSetting = require('../models/WebsiteSetting');

const defaults = {
  siteName: 'ECPR Church Management & Information System',
  logo: '',
  favicon: '',
  contactEmail: 'musabyi120@yahoo.fr',
  phoneNumbers: ['0788755683', '0728755683'],
  socialLinks: { facebook: '', youtube: '', x: '', instagram: '' },
  footerText: 'Eglise Chretienne de Pentecote au Rwanda (ECPR ASBL). All rights reserved.',
  defaultLanguage: 'en',
  maintenanceMode: false
};

exports.getSettings = async (req, res, next) => {
  try {
    let item = await WebsiteSetting.findOne();
    if (!item) item = await WebsiteSetting.create(defaults);
    res.json({ success: true, item });
  } catch (e) { next(e); }
};
exports.updateSettings = async (req, res, next) => {
  try {
    const allowed = ['siteName','logo','favicon','contactEmail','phoneNumbers','socialLinks','footerText','defaultLanguage','maintenanceMode'];
    const payload = {};
    for (const k of allowed) if (req.body[k] !== undefined) payload[k] = req.body[k];
    let item = await WebsiteSetting.findOne();
    if (!item) item = await WebsiteSetting.create({ ...defaults, ...payload });
    else { Object.assign(item, payload); await item.save(); }
    res.json({ success: true, item });
  } catch (e) { next(e); }
};
