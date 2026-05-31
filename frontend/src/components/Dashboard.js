import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { productAPI, stockInAPI, stockOutAPI } from '../services/api';

function Dashboard() {
  const [stats, setStats] = useState({ products: 0, stockIns: 0, stockOuts: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [products, stockIns, stockOuts] = await Promise.all([
          productAPI.getAll(),
          stockInAPI.getAll(),
          stockOutAPI.getAll(),
        ]);
        setStats({
          products: products.data.length,
          stockIns: stockIns.data.length,
          stockOuts: stockOuts.data.length,
        });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const cards = [
    {
      label: 'Total Products',
      value: stats.products,
      color: 'bg-blue-500',
      link: '/products',
    },
    {
      label: 'Stock In Records',
      value: stats.stockIns,
      color: 'bg-green-500',
      link: '/stockin',
    },
    {
      label: 'Stock Out Records',
      value: stats.stockOuts,
      color: 'bg-orange-500',
      link: '/stockout',
    },
  ];

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>
        <p className="text-gray-600 mt-2">
          Welcome to Ecole Primaire Sainte Anne Stock Management System
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {cards.map((card) => (
          <Link key={card.label} to={card.link}>
            <div className="bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-sm font-medium">{card.label}</p>
                  <p className="text-3xl font-bold text-gray-800 mt-2">
                    {loading ? '...' : card.value}
                  </p>
                </div>
                <div className={`${card.color} w-14 h-14 rounded-full opacity-20`} />
              </div>
            </div>
          </Link>
        ))}
      </div>

      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link
            to="/products"
            className="bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg p-4 text-center transition-colors"
          >
            <p className="text-blue-700 font-medium">Manage Products</p>
            <p className="text-blue-500 text-sm mt-1">Add / Edit / Delete</p>
          </Link>
          <Link
            to="/stockin"
            className="bg-green-50 hover:bg-green-100 border border-green-200 rounded-lg p-4 text-center transition-colors"
          >
            <p className="text-green-700 font-medium">Record Stock In</p>
            <p className="text-green-500 text-sm mt-1">Add bought products</p>
          </Link>
          <Link
            to="/stockout"
            className="bg-orange-50 hover:bg-orange-100 border border-orange-200 rounded-lg p-4 text-center transition-colors"
          >
            <p className="text-orange-700 font-medium">Record Stock Out</p>
            <p className="text-orange-500 text-sm mt-1">Log used products</p>
          </Link>
          <Link
            to="/reports"
            className="bg-purple-50 hover:bg-purple-100 border border-purple-200 rounded-lg p-4 text-center transition-colors"
          >
            <p className="text-purple-700 font-medium">Generate Reports</p>
            <p className="text-purple-500 text-sm mt-1">Weekly / Daily summary</p>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
