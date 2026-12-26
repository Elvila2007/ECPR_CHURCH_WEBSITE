const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const SiteSlide = require('../models/SiteSlide');
const Campaign = require('../models/Campaign');
const Sermon = require('../models/Sermon');
const WebsiteSetting = require('../models/WebsiteSetting');
const Project = require('../models/Project');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const px = (id, w = 1600, h = 900) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}&h=${h}&fit=crop`;

const slides = [
  {
    eyebrow: 'Eglise Chretienne de Pentecote au Rwanda',
    title: 'Proclaiming the Gospel, Serving Communities',
    subtitle: 'A Christ-centered Pentecostal community rooted in faith, prayer, and practical development in Rwanda.',
    image: px(2351722),
    primaryLabel: 'Learn About Us',
    primaryTo: '/about',
    secondaryLabel: 'Watch Sermons',
    secondaryTo: '/sermons',
    displayOrder: 1,
    isActive: true,
  },
  {
    eyebrow: 'Faith in Action',
    title: 'Hope for Rwanda',
    subtitle: 'Through education, medical outreach, and community development, we serve people in the name of Christ.',
    image: px(6646918),
    primaryLabel: 'Explore Our Impact',
    primaryTo: '/impact',
    secondaryLabel: 'Support the Mission',
    secondaryTo: '/donate',
    displayOrder: 2,
    isActive: true,
  },
  {
    eyebrow: 'Join Us This Sunday',
    title: 'Worship, Fellowship & the Word',
    subtitle: 'Come as you are. Grow in faith, serve with your gifts, and belong to a family of believers.',
    image: px(8814997),
    primaryLabel: 'Upcoming Events',
    primaryTo: '/events',
    secondaryLabel: 'Send a Prayer Request',
    secondaryTo: '/prayer-request',
    displayOrder: 3,
    isActive: true,
  },
];

const campaigns = [
  { name: 'Church Ministry', description: 'Support worship, pastoral care, evangelism, and discipleship across ECPR congregations.', goalAmount: 20000000, currency: 'RWF', isActive: true },
  { name: 'School & Education Activities', description: 'Provide school supplies, tuition support, and learning opportunities for children in need.', goalAmount: 15000000, currency: 'RWF', isActive: true },
  { name: 'Medical Activities', description: 'Fund community health outreach, consultations, and essential care for vulnerable families.', goalAmount: 18000000, currency: 'RWF', isActive: true },
  { name: 'Social & Community Development', description: 'Empower families through practical social programs and community development initiatives.', goalAmount: 12000000, currency: 'RWF', isActive: true },
];

const sermons = [
  {
    title: 'The Great Commission: Go and Make Disciples',
    speaker: 'ECPR Pastoral Team',
    series: 'Faith in Action',
    scripture: 'Matthew 28:18-20',
    description: 'A call to proclaim the Gospel in word and deed, starting in our own communities and reaching the nations.',
    mediaType: 'video',
    thumbnail: px(8815009, 800, 500),
    duration: '38 min',
    isPublished: true,
  },
  {
    title: 'Prayer That Changes Things',
    speaker: 'ECPR Leadership',
    series: 'Rooted in Prayer',
    scripture: 'Philippians 4:6-7',
    description: 'Learning to bring every need to God with thanksgiving and to trust His peace that guards our hearts.',
    mediaType: 'audio',
    thumbnail: px(2258251, 800, 500),
    duration: '32 min',
    isPublished: true,
  },
  {
    title: 'Salt and Light in Our Communities',
    speaker: 'ECPR Pastoral Team',
    series: 'Faith in Action',
    scripture: 'Matthew 5:13-16',
    description: 'How believers serve their neighborhoods through love, integrity, and practical development.',
    mediaType: 'video',
    thumbnail: px(6646926, 800, 500),
    duration: '41 min',
    isPublished: true,
  },
];

const run = async () => {
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI is missing in .env');
  await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 5000 });

  if (await SiteSlide.countDocuments() === 0) {
    await SiteSlide.insertMany(slides);
    console.log('Hero slides seeded.');
  }
  if (await Campaign.countDocuments() === 0) {
    await Campaign.insertMany(campaigns);
    console.log('Giving campaigns seeded.');
  }
  if (await Sermon.countDocuments() === 0) {
    await Sermon.insertMany(sermons);
    console.log('Sermons seeded.');
  }
  await WebsiteSetting.updateOne({}, {
    $setOnInsert: {
      siteName: 'ECPR Church Management & Information System',
      contactEmail: 'musabyi120@yahoo.fr',
      phoneNumbers: ['0788755683', '0728755683'],
      footerText: 'Eglise Chretienne de Pentecote au Rwanda (ECPR ASBL). All rights reserved.',
      defaultLanguage: 'en',
      maintenanceMode: false,
      enableOnlineGiving: true,
    },
  }, { upsert: true });
  await Project.updateMany({ beneficiariesCount: { $exists: false } }, { $set: { beneficiariesCount: 0, budget: 0, spent: 0 } });

  const slideFixes = { 1: px(2351722), 2: px(6646918), 3: px(8814997) };
  for (const [order, image] of Object.entries(slideFixes)) {
    await SiteSlide.updateMany(
      { displayOrder: Number(order), image: /pexels\.com\/photos\/\d+\// },
      { $set: { image } }
    );
  }
  const sermonFixes = {
    'The Great Commission: Go and Make Disciples': px(8815009, 800, 500),
    'Prayer That Changes Things': px(2258251, 800, 500),
    'Salt and Light in Our Communities': px(6646926, 800, 500),
  };
  for (const [title, thumbnail] of Object.entries(sermonFixes)) {
    await Sermon.updateMany(
      { title, thumbnail: /pexels\.com\/photos\/\d+\// },
      { $set: { thumbnail } }
    );
  }

  await mongoose.disconnect();
  console.log('Innovation seed completed.');
};

run().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
