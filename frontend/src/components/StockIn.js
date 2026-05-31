import React, { useState, useEffect } from 'react';
import { stockInAPI, productAPI } from '../services/api';

function StockIn() {
  const [stockIns, setStockIns] = useState([]);
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({
    product: '',
    date: new Date().toISOString().split('T')[0],
    quantity: '',
    unitPrice: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchStockIns();
    fetchProducts();
  }, []);

  const fetchStockIns = async () => {
    try {
      const { data } = await stockInAPI.getAll();
      setStockIns(data);
    } catch (err) {
      setError('Failed to load stock in records');
    }
  };

  const fetchProducts = async () => {
    try {
      const { data } = await productAPI.getAll();
      setProducts(data);
    } catch (err) {
      setError('Failed to load products');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.product || !form.date || !form.quantity || !form.unitPrice) {
      setError('All fields are required');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await stockInAPI.create({
        product: form.product,
        date: form.date,
        quantity: Number(form.quantity),
        unitPrice: Number(form.unitPrice),
      });
      setForm({
        product: '',
        date: new Date().toISOString().split('T')[0],
        quantity: '',
        unitPrice: '',
      });
      await fetchStockIns();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to record stock in');
    } finally {
      setLoading(false);
    }
  };

  const totalPrice = form.quantity && form.unitPrice
    ? Number(form.quantity) * Number(form.unitPrice)
    : 0;

  return (
    <div className="max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Stock In - Record Bought Products</h1>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-4">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">New Stock In Entry</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Product</label>
              <select
                value={form.product}
                onChange={(e) => setForm({ ...form, product: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
                required
              >
                <option value="">Select a product</option>
                {products.map((p) => (
                  <option key={p._id} value={p._id}>{p.productName}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
              <input
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Quantity</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.quantity}
                  onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
                  placeholder="e.g., 100"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Unit Price (RWF)</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.unitPrice}
                  onChange={(e) => setForm({ ...form, unitPrice: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
                  placeholder="e.g., 500"
                  required
                />
              </div>
            </div>
            <div className="bg-gray-50 p-3 rounded-lg">
              <p className="text-sm text-gray-600">Total Price:</p>
              <p className="text-xl font-bold text-green-700">{totalPrice.toLocaleString()} RWF</p>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-green-700 hover:bg-green-800 text-white font-semibold py-2 px-4 rounded-lg transition-colors disabled:opacity-50"
            >
              {loading ? 'Saving...' : 'Record Stock In'}
            </button>
          </form>
        </div>

        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          <h2 className="text-lg font-semibold text-gray-800 p-6 pb-4 border-b">Recent Stock In Records</h2>
          <div className="overflow-x-auto max-h-96">
            <table className="w-full">
              <thead className="bg-gray-50 sticky top-0">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Qty</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Unit Price</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {stockIns.slice(0, 20).map((si) => (
                  <tr key={si._id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-medium text-gray-800">
                      {si.product?.productName || 'N/A'}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {new Date(si.date).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-800 text-right">{si.quantity}</td>
                    <td className="px-4 py-3 text-sm text-gray-800 text-right">
                      {si.unitPrice?.toLocaleString()} RWF
                    </td>
                    <td className="px-4 py-3 text-sm font-semibold text-green-700 text-right">
                      {si.totalPrice?.toLocaleString()} RWF
                    </td>
                  </tr>
                ))}
                {stockIns.length === 0 && (
                  <tr>
                    <td colSpan="5" className="px-4 py-8 text-center text-gray-500">
                      No stock in records yet
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export default StockIn;
