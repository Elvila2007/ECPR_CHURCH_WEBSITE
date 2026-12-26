const express = require('express');
const router = express.Router();
const { uploadSingle } = require('../controllers/uploadController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const upload = require('../middleware/uploadMiddleware');

const handleUpload = (req, res, next) => {
  upload.single('file')(req, res, (err) => {
    if (err) return res.status(400).json({ success: false, message: err.message || 'Upload failed' });
    next();
  });
};

router.post('/', protect, authorize('superadmin', 'admin', 'editor'), handleUpload, uploadSingle);

module.exports = router;
