const express = require('express');
const c = require('../controllers/dashboardController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const router = express.Router();
router.get('/', protect, authorize('superadmin','admin','editor'), c.getStats);
module.exports = router;
