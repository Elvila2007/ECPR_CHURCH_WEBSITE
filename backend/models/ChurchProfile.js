const mongoose = require('mongoose');

const churchProfileSchema = new mongoose.Schema(
  {
    organizationName: { type: String, default: 'Eglise Chretienne de Pentecote au Rwanda (ECPR ASBL)', trim: true },
    englishName: { type: String, default: 'Pentecostal Christian Church in Rwanda', trim: true },
    registrationDetails: { type: String, default: '' },
    vision: { type: String, default: '' },
    mission: { type: String, default: '' },
    objectives: [{ type: String, trim: true }],
    history: { type: String, default: '' },
    geographicScope: { type: String, default: '' },
    targetAudience: [{ type: String, trim: true }],
    email: { type: String, default: 'musabyi120@yahoo.fr', trim: true },
    phoneNumbers: [{ type: String, trim: true }],
    website: { type: String, default: 'www.pccr.e-monsite.com', trim: true },
    logo: { type: String, default: '' },
    address: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ChurchProfile', churchProfileSchema);
