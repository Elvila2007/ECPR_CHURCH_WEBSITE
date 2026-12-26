const express = require('express');
const { getProfile, updateProfile } = require('../controllers/profileController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const router = express.Router();
router.get('/', getProfile);
router.put('/', protect, authorize('superadmin','admin','editor'), updateProfile);
module.exports = router;
