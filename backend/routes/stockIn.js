const express = require('express');
const {
  getStockIns,
  createStockIn,
  getStockInReport,
} = require('../controllers/stockInController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.route('/')
  .get(protect, getStockIns)
  .post(protect, createStockIn);

router.get('/report', protect, getStockInReport);

module.exports = router;
