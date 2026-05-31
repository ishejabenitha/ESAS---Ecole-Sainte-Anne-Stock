const express = require('express');
const { getFullReport } = require('../controllers/reportController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/', protect, getFullReport);

module.exports = router;
