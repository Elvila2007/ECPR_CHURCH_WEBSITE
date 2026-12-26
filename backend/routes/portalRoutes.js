const express = require('express');
const c = require('../controllers/portalController');
const router = express.Router();
router.post('/request-code', c.requestCode);
router.post('/verify-code', c.verifyCode);
router.get('/summary', c.summary);
module.exports = router;
