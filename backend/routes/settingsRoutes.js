const express = require('express');
const c = require('../controllers/settingsController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const router = express.Router();
router.get('/', c.getSettings);
router.put('/', protect, authorize('superadmin','admin'), c.updateSettings);
module.exports = router;
