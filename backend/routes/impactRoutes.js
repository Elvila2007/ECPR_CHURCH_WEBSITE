const express = require('express');
const c = require('../controllers/impactController');
const router = express.Router();
router.get('/public', c.publicImpact);
module.exports = router;
