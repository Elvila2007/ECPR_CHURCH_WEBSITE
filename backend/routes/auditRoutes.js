const express = require('express');
const c = require('../controllers/auditController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const router = express.Router();
router.get('/', protect, authorize('superadmin', 'admin'), c.list);
module.exports = router;
