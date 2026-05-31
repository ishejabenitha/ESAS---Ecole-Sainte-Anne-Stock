import React, { useState } from 'react';
import { reportAPI } from '../services/api';

function Reports() {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [report, setReport] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const setToday = () => {
    const today = new Date().toISOString().split('T')[0];
    setStartDate(today);
    setEndDate(today);
  };

  const setThisWeek = () => {
    const today = new Date();
    const monday = new Date(today);
    monday.setDate(today.getDate() - ((today.getDay() + 6) % 7));
    setStartDate(monday.toISOString().split('T')[0]);
    setEndDate(today.toISOString().split('T')[0]);
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!startDate || !endDate) {
      setError('Please select start and end dates');
      return;
    }
    if (endDate < startDate) {
      setError('End date cannot be before start date');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const { data } = await reportAPI.getFull(startDate, endDate);
      setReport(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to generate report');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Stock Reports</h1>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-4">
          {error}
        </div>
      )}

      <div className="bg-white rounded-xl shadow-md p-6 mb-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Select Period</h2>
        <form onSubmit={handleGenerate} className="space-y-4">
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={setToday}
              className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors">
              Today
            </button>
            <button type="button" onClick={setThisWeek}
              className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors">
              This Week
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
                required
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full md:w-auto bg-purple-700 hover:bg-purple-800 text-white font-semibold py-2 px-8 rounded-lg transition-colors disabled:opacity-50"
          >
            {loading ? 'Generating...' : 'Generate Report'}
          </button>
        </form>
      </div>

      {report && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-2">
              Report Summary
            </h2>
            <p className="text-gray-500 text-sm mb-4">
              Period: {new Date(report.period.startDate).toLocaleDateString()} - {new Date(report.period.endDate).toLocaleDateString()}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                <p className="text-sm text-green-600 font-medium">Total Money Used</p>
                <p className="text-2xl font-bold text-green-800">
                  {report.totalMoneyUsed.toLocaleString()} RWF
                </p>
              </div>
              <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                <p className="text-sm text-blue-600 font-medium">Total Stock In</p>
                <p className="text-2xl font-bold text-blue-800">
                  {report.totalStockInQuantity.toLocaleString()} units
                </p>
              </div>
              <div className="bg-orange-50 rounded-lg p-4 border border-orange-200">
                <p className="text-sm text-orange-600 font-medium">Total Stock Out</p>
                <p className="text-2xl font-bold text-orange-800">
                  {report.totalStockOutQuantity.toLocaleString()} units
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md overflow-hidden">
            <h2 className="text-lg font-semibold text-gray-800 p-6 pb-4 border-b">
              Stock Status (Remaining per Product)
            </h2>
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Total Stock In</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Total Stock Out</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Remaining</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {report.stockStatus.map((item, i) => (
                  <tr key={i} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-medium text-gray-800">{item.product}</td>
                    <td className="px-6 py-4 text-right text-gray-800">{item.totalIn}</td>
                    <td className="px-6 py-4 text-right text-gray-800">{item.totalOut}</td>
                    <td className={`px-6 py-4 text-right font-semibold ${
                      item.remaining > 0 ? 'text-green-600' : item.remaining === 0 ? 'text-gray-500' : 'text-red-600'
                    }`}>
                      {item.remaining}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl shadow-md overflow-hidden">
              <h2 className="text-lg font-semibold text-gray-800 p-6 pb-4 border-b">
                Stock In Details
              </h2>
              <div className="overflow-x-auto max-h-64">
                <table className="w-full">
                  <thead className="bg-gray-50 sticky top-0">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                      <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Qty</th>
                      <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {report.stockIns.map((si) => (
                      <tr key={si._id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm">{si.product?.productName || 'N/A'}</td>
                        <td className="px-4 py-3 text-sm">{new Date(si.date).toLocaleDateString()}</td>
                        <td className="px-4 py-3 text-sm text-right">{si.quantity}</td>
                        <td className="px-4 py-3 text-sm text-right">{si.totalPrice?.toLocaleString()} RWF</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-md overflow-hidden">
              <h2 className="text-lg font-semibold text-gray-800 p-6 pb-4 border-b">
                Stock Out Details
              </h2>
              <div className="overflow-x-auto max-h-64">
                <table className="w-full">
                  <thead className="bg-gray-50 sticky top-0">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                      <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Qty</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {report.stockOuts.map((so) => (
                      <tr key={so._id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm">{so.product?.productName || 'N/A'}</td>
                        <td className="px-4 py-3 text-sm">{new Date(so.date).toLocaleDateString()}</td>
                        <td className="px-4 py-3 text-sm text-right">{so.quantity}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Reports;
