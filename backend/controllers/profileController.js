const ChurchProfile = require('../models/ChurchProfile');

const defaults = {
  organizationName: 'Eglise Chretienne de Pentecote au Rwanda (ECPR ASBL)',
  englishName: 'Pentecostal Christian Church in Rwanda',
  registrationDetails: "Arrete Ministeriel No 036/17 du 16 October 2002. Journal Officiel 46ieme Annee No 20bis du 15 October 2007. Certificate of Compliance dated 15/04/2012. Certificate of Compliance No 223/RGB/2020.",
  vision: 'Mark 16:15 - "Go into all the World and preach the good news to all creation."',
  mission: 'To proclaim the Gospel and run activities of Development.',
  objectives: [
    'To proclaim the Gospel of Salvation according to the order given by Jesus Christ.',
    'To develop social activities, school activities and medical activities.'
  ],
  history: '',
  geographicScope: 'Rwanda',
  targetAudience: ['Church members', 'Church leaders', 'Pastors and administrators', 'Visitors and Christians', 'Development beneficiaries', 'Potential partners and supporters'],
  email: 'musabyi120@yahoo.fr',
  phoneNumbers: ['0788755683', '0728755683'],
  website: 'www.pccr.e-monsite.com',
  logo: '',
  address: ''
};

exports.getProfile = async (req, res, next) => {
  try {
    let profile = await ChurchProfile.findOne();
    if (!profile) profile = await ChurchProfile.create(defaults);
    res.json({ success: true, item: profile });
  } catch (error) { next(error); }
};

exports.updateProfile = async (req, res, next) => {
  try {
    const allowed = ['organizationName','englishName','registrationDetails','vision','mission','objectives','history','geographicScope','targetAudience','email','phoneNumbers','website','logo','address'];
    const payload = {};
    for (const k of allowed) if (req.body[k] !== undefined) payload[k] = req.body[k];
    let profile = await ChurchProfile.findOne();
    if (!profile) profile = await ChurchProfile.create({ ...defaults, ...payload });
    else {
      Object.assign(profile, payload);
      await profile.save();
    }
    res.json({ success: true, item: profile });
  } catch (error) { next(error); }
};
