const { uploadMedia } = require('../utils/uploadToCloudinary');

exports.uploadSingle = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });
    const isVideo = (req.file.mimetype || '').startsWith('video/');
    const up = await uploadMedia(req.file.buffer, req.file.originalname, req.body.folder || 'gallery', isVideo ? 'video' : 'image');
    res.json({ success: true, ...up });
  } catch (e) { next(e); }
};
