const express = require('express');
const c = require('../controllers/searchController');
const router = express.Router();
router.get('/', c.search);
module.exports = router;
