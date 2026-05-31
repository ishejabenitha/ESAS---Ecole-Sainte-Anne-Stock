const StockOut = require('../models/StockOut');

const getStockOuts = async (req, res) => {
  try {
    const stockOuts = await StockOut.find()
      .populate('product', 'productName')
      .sort({ date: -1 });
    res.json(stockOuts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createStockOut = async (req, res) => {
  try {
    const { product, date, quantity } = req.body;
    const stockOut = await StockOut.create({ product, date, quantity });
    const populated = await stockOut.populate('product', 'productName');
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getStockOutReport = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const filter = {};
    if (startDate && endDate) {
      filter.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      };
    }

    const stockOuts = await StockOut.find(filter)
      .populate('product', 'productName')
      .sort({ date: -1 });

    const totalQuantity = stockOuts.reduce((sum, item) => sum + item.quantity, 0);

    res.json({ stockOuts, totalQuantity });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getStockOuts, createStockOut, getStockOutReport };
