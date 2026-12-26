const cloudinary = require('cloudinary').v2;

const isPlaceholder = (value) =>
  !value || /^(your_|replace_with_)/i.test(value.trim()) || /example|placeholder/i.test(value.trim());

const configured =
  !isPlaceholder(process.env.CLOUDINARY_CLOUD_NAME) &&
  !isPlaceholder(process.env.CLOUDINARY_API_KEY) &&
  !isPlaceholder(process.env.CLOUDINARY_API_SECRET);

if (configured) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

cloudinary.isConfigured = () => Boolean(configured);

module.exports = cloudinary;
