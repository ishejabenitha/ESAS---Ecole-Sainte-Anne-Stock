const express = require('express');
const {
  getStockOuts,
  createStockOut,
  getStockOutReport,
} = require('../controllers/stockOutController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.route('/')
  .get(protect, getStockOuts)
  .post(protect, createStockOut);

router.get('/report', protect, getStockOutReport);

module.exports = router;
