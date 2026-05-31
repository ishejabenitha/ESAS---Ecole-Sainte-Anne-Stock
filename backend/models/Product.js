const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema({
  productName: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true,
  },
}, { timestamps: true });

module.exports = mongoose.model('Product', ProductSchema);
