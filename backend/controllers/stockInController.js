const StockIn = require('../models/StockIn');

const getStockIns = async (req, res) => {
  try {
    const stockIns = await StockIn.find()
      .populate('product', 'productName')
      .sort({ date: -1 });
    res.json(stockIns);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createStockIn = async (req, res) => {
  try {
    const { product, date, quantity, unitPrice } = req.body;
    const stockIn = await StockIn.create({
      product,
      date,
      quantity,
      unitPrice,
      totalPrice: quantity * unitPrice,
    });
    const populated = await stockIn.populate('product', 'productName');
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getStockInReport = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const filter = {};
    if (startDate && endDate) {
      filter.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      };
    }

    const stockIns = await StockIn.find(filter)
      .populate('product', 'productName')
      .sort({ date: -1 });

    const totalAmount = stockIns.reduce((sum, item) => sum + item.totalPrice, 0);

    res.json({ stockIns, totalAmount });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getStockIns, createStockIn, getStockInReport };
