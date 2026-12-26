const mongoose = require('mongoose');

const websiteSettingSchema = new mongoose.Schema(
  {
    siteName: { type: String, default: 'ECPR Church Management & Information System' },
    logo: { type: String, default: '' },
    favicon: { type: String, default: '' },
    contactEmail: { type: String, default: 'musabyi120@yahoo.fr' },
    phoneNumbers: [{ type: String, trim: true }],
    socialLinks: {
      facebook: { type: String, default: '' },
      youtube: { type: String, default: '' },
      x: { type: String, default: '' },
      instagram: { type: String, default: '' },
    },
    footerText: { type: String, default: 'Eglise Chretienne de Pentecote au Rwanda (ECPR ASBL). All rights reserved.' },
    defaultLanguage: { type: String, enum: ['en', 'fr', 'rw'], default: 'en' },
    maintenanceMode: { type: Boolean, default: false },
    whatsappNumber: { type: String, default: '' },
    livestreamUrl: { type: String, default: '' },
    givingInstructions: { type: String, default: '' },
    enableOnlineGiving: { type: Boolean, default: true },
    seoTitle: { type: String, default: '' },
    seoDescription: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('WebsiteSetting', websiteSettingSchema);
