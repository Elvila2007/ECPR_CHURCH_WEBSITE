const fs = require('fs');
const path = require('path');
const cloudinary = require('../config/cloudinary');
const { uploadToCloudinary } = require('./uploadHelper');

const isConfigured = typeof cloudinary.isConfigured === 'function' && cloudinary.isConfigured();

const saveLocal = (buffer, originalname = 'file') => {
  const dir = path.join(__dirname, '..', 'uploads');
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  const safe = originalname.replace(/[^a-zA-Z0-9.\-_]/g, '_');
  const name = `${Date.now()}-${Math.round(Math.random() * 1e9)}-${safe}`;
  fs.writeFileSync(path.join(dir, name), buffer);
  const base = process.env.SERVER_URL || `http://localhost:${process.env.PORT || 5000}`;
  return { url: `${base}/uploads/${name}`, publicId: name, resourceType: 'local' };
};

const uploadMedia = async (buffer, originalname, folder = 'gallery', resourceType = 'image') => {
  if (isConfigured) {
    const up = await uploadToCloudinary(buffer, folder, resourceType);
    return { url: up.secure_url, publicId: up.public_id, resourceType };
  }
  return saveLocal(buffer, originalname);
};

module.exports = { uploadMedia, saveLocal, isCloudinaryConfigured: isConfigured };
