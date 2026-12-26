const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const ChurchProfile = require('../models/ChurchProfile');
const WebsiteSetting = require('../models/WebsiteSetting');
const Partner = require('../models/Partner');
const Doctrine = require('../models/Doctrine');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const doctrines = [
  { sectionNumber: 1, displayOrder: 1, title: 'The Bible as God\'s Word', content: 'We believe the Bible is the inspired Word of God and the final authority for faith and life. (Editable by administrator.)', bibleReferences: ['2 Timothy 3:16-17'] },
  { sectionNumber: 2, displayOrder: 2, title: 'God the Father', content: 'We believe in one eternal God, the Father Almighty, Creator of heaven and earth. (Editable by administrator.)', bibleReferences: ['Genesis 1:1'] },
  { sectionNumber: 3, displayOrder: 3, title: 'Jesus Christ', content: 'We believe in Jesus Christ, the Son of God, our Lord and Savior. (Editable by administrator.)', bibleReferences: ['John 3:16'] },
  { sectionNumber: 4, displayOrder: 4, title: 'The Holy Spirit', content: 'We believe in the Holy Spirit who empowers believers for life and service. (Editable by administrator.)', bibleReferences: ['Acts 1:8'] },
  { sectionNumber: 5, displayOrder: 5, title: 'Human Nature', content: 'We believe all people are created by God and in need of His grace. (Editable by administrator.)', bibleReferences: ['Romans 3:23'] },
  { sectionNumber: 6, displayOrder: 6, title: 'Salvation', content: 'We believe salvation is by grace through faith in Jesus Christ. (Editable by administrator.)', bibleReferences: ['Ephesians 2:8-9'] },
  { sectionNumber: 7, displayOrder: 7, title: 'The Church', content: 'We believe the Church is the body of Christ called to worship, fellowship, and mission. (Editable by administrator.)', bibleReferences: ['Ephesians 1:22-23'] },
  { sectionNumber: 8, displayOrder: 8, title: 'Sacraments', content: 'We observe the ordinances instituted by Christ as taught in Scripture. (Editable by administrator.)', bibleReferences: [] },
  { sectionNumber: 9, displayOrder: 9, title: 'Baptism', content: 'We believe in baptism as an act of obedience and public confession of faith. (Editable by administrator.)', bibleReferences: ['Matthew 28:19'] },
  { sectionNumber: 10, displayOrder: 10, title: 'The Lord\'s Supper', content: 'We observe the Lord\'s Supper in remembrance of Christ\'s sacrifice. (Editable by administrator.)', bibleReferences: ['1 Corinthians 11:23-26'] },
  { sectionNumber: 11, displayOrder: 11, title: 'Unity of the Church', content: 'We believe in the unity of believers in Christ. (Editable by administrator.)', bibleReferences: ['John 17:21'] },
  { sectionNumber: 12, displayOrder: 12, title: 'Church and Government', content: 'We believe the Church should respect lawful authority while obeying God above all. (Editable by administrator.)', bibleReferences: ['Romans 13:1'] },
  { sectionNumber: 13, displayOrder: 13, title: 'The Second Coming of Jesus', content: 'We believe in the return of Jesus Christ. (Editable by administrator.)', bibleReferences: ['Acts 1:11'] },
  { sectionNumber: 14, displayOrder: 14, title: 'Church Leadership', content: 'We believe God appoints leaders to serve and shepherd the Church. (Editable by administrator.)', bibleReferences: ['Ephesians 4:11-12'] }
];

const run = async () => {
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI is missing in .env');
  await mongoose.connect(process.env.MONGO_URI);

  const profileExists = await ChurchProfile.findOne();
  if (!profileExists) {
    await ChurchProfile.create({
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
    });
    console.log('Church profile seeded.');
  } else {
    console.log('Church profile already exists.');
  }

  const settingsExists = await WebsiteSetting.findOne();
  if (!settingsExists) {
    await WebsiteSetting.create({
      siteName: 'ECPR Church Management & Information System',
      contactEmail: 'musabyi120@yahoo.fr',
      phoneNumbers: ['0788755683', '0728755683'],
      footerText: 'Eglise Chretienne de Pentecote au Rwanda (ECPR ASBL). All rights reserved.',
      defaultLanguage: 'en',
      maintenanceMode: false,
      socialLinks: { facebook: '', youtube: '', x: '', instagram: '' }
    });
    console.log('Website settings seeded.');
  } else {
    console.log('Website settings already exist.');
  }

  for (const name of ['Salt and Light International', 'FHPO']) {
    const exists = await Partner.findOne({ name });
    if (!exists) {
      await Partner.create({ name, description: '', logo: '', website: '', isActive: true });
      console.log('Partner seeded:', name);
    }
  }

  const doctrineCount = await Doctrine.countDocuments();
  if (doctrineCount === 0) {
    await Doctrine.insertMany(doctrines.map(d => ({ ...d, isPublished: true, language: 'en' })));
    console.log('Doctrine sections seeded (editable placeholders).');
  } else {
    console.log('Doctrine already exists.');
  }

  await mongoose.disconnect();
  console.log('Seed data completed.');
};

run().catch((err) => {
  console.error('Seed data failed:', err.message);
  process.exit(1);
});
