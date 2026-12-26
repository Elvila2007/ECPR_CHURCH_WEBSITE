const multer = require('multer');
const path = require('path');

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const allowed = /jpeg|jpg|png|webp|gif|mp4|webm|mov/;
  const ext = allowed.test(path.extname(file.originalname).toLowerCase());
  const mime = /image\/(jpeg|jpg|png|webp|gif)|video\/(mp4|webm|quicktime)/.test(file.mimetype);
  if (ext && mime) return cb(null, true);
  cb(new Error('Invalid file type. Allowed: images (jpg, png, webp, gif) and videos (mp4, webm, mov)'));
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 },
});

module.exports = upload;
