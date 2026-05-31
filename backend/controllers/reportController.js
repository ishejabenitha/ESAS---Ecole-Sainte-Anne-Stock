const StockIn = require('../models/StockIn');
const StockOut = require('../models/StockOut');
const Product = require('../models/Product');

const getFullReport = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const filter = {};
    if (startDate && endDate) {
      filter.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate + 'T23:59:59.999Z'),
      };
    }

    const stockIns = await StockIn.find(filter)
      .populate('product', 'productName')
      .sort({ date: -1 });

    const stockOuts = await StockOut.find(filter)
      .populate('product', 'productName')
      .sort({ date: -1 });

    const totalMoneyUsed = stockIns.reduce((sum, item) => sum + item.totalPrice, 0);
    const totalStockInQuantity = stockIns.reduce((sum, item) => sum + item.quantity, 0);
    const totalStockOutQuantity = stockOuts.reduce((sum, item) => sum + item.quantity, 0);

    const products = await Product.find();

    const stockStatus = products.map((p) => {
      const totalIn = stockIns
        .filter((si) => si.product._id.toString() === p._id.toString())
        .reduce((sum, si) => sum + si.quantity, 0);

      const totalOut = stockOuts
        .filter((so) => so.product._id.toString() === p._id.toString())
        .reduce((sum, so) => sum + so.quantity, 0);

      return {
        product: p.productName,
        totalIn,
        totalOut,
        remaining: totalIn - totalOut,
      };
    });

    res.json({
      period: { startDate, endDate },
      stockIns,
      stockOuts,
      stockStatus,
      totalMoneyUsed,
      totalStockInQuantity,
      totalStockOutQuantity,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getFullReport };
