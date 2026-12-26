const express = require('express');
const c = require('../controllers/givingController');
const router = express.Router();
router.get('/campaigns/public', c.publicCampaigns);
router.get('/lookup/:reference', c.lookup);
router.post('/initiate', c.initiate);
module.exports = router;
