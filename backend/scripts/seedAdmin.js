const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const User = require('../models/User');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const run = async () => {
  const { MONGO_URI, SUPERADMIN_NAME, SUPERADMIN_EMAIL, SUPERADMIN_PASSWORD } = process.env;
  if (!MONGO_URI) throw new Error('MONGO_URI is missing in .env');
  if (!SUPERADMIN_EMAIL || !SUPERADMIN_PASSWORD) {
    throw new Error('SUPERADMIN_EMAIL and SUPERADMIN_PASSWORD must be set in .env');
  }
  if (String(SUPERADMIN_PASSWORD).length < 8) {
    throw new Error('SUPERADMIN_PASSWORD must be at least 8 characters');
  }

  await mongoose.connect(MONGO_URI);
  const email = SUPERADMIN_EMAIL.toLowerCase().trim();
  let user = await User.findOne({ email }).select('+password');
  if (user) {
    user.fullName = SUPERADMIN_NAME || user.fullName;
    user.role = 'superadmin';
    user.isActive = true;
    if (SUPERADMIN_PASSWORD) user.password = SUPERADMIN_PASSWORD;
    await user.save();
    console.log('Superadmin updated:', email);
  } else {
    await User.create({
      fullName: SUPERADMIN_NAME || 'ECPR Super Admin',
      email,
      password: SUPERADMIN_PASSWORD,
      role: 'superadmin',
      isActive: true,
    });
    console.log('Superadmin created:', email);
  }
  await mongoose.disconnect();
};

run().catch((err) => {
  console.error('Seed admin failed:', err.message);
  process.exit(1);
});
