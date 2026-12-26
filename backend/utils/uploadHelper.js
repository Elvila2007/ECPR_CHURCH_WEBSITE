const cloudinary = require('../config/cloudinary');

const ensureCloudinaryConfigured = () => {
  if (!cloudinary.isConfigured || !cloudinary.isConfigured()) {
    const err = new Error('Image upload is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in backend/.env.');
    err.statusCode = 400;
    throw err;
  }
};

const uploadToCloudinary = (fileBuffer, folder, resourceType = 'image') => {
  ensureCloudinaryConfigured();
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: `ecpr/${folder}`, resource_type: resourceType },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    stream.end(fileBuffer);
  });
};

const deleteFromCloudinary = async (publicId, resourceType = 'image') => {
  if (!publicId || !cloudinary.isConfigured || !cloudinary.isConfigured()) return;
  await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
};

module.exports = { uploadToCloudinary, deleteFromCloudinary };
