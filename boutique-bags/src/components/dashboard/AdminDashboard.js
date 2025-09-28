import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { adminListOrders, getAdminStats } from '../../services/api';
import StatsCards from './StatsCards';
import LatestOrders from './LatestOrders';
import OrdersChart from './OrdersChart';

export default function AdminDashboard() {
  const { logout } = useAuth();
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState({
    totalVisitors: 0,
    totalUsers: 0,
    totalProducts: 0,
    totalOrders: 0,
    revenue: 0,
  });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch both orders and stats in parallel
      const [ordersData, statsData] = await Promise.all([
        adminListOrders(),
        getAdminStats()
      ]);
      
      setOrders(ordersData);
      
      // Use API stats data, with fallback calculations if needed
      const totalOrders = ordersData.length;
      const revenue = ordersData.reduce((sum, order) => sum + order.totalAmount, 0);
      
      setStats({
        totalVisitors: statsData?.totalVisitors || 0,
        totalUsers: statsData?.totalUsers || 0,
        totalProducts: statsData?.totalProducts || 0,
        totalOrders: statsData?.totalOrders || totalOrders,
        revenue: statsData?.revenue || revenue,
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      
      // Fallback: calculate from orders data if API fails
      try {
        const ordersData = await adminListOrders();
        setOrders(ordersData);
        
        const totalOrders = ordersData.length;
        const revenue = ordersData.reduce((sum, order) => sum + order.totalAmount, 0);
        
        setStats({
          totalVisitors: 0,
          totalUsers: 0,
          totalProducts: 0,
          totalOrders,
          revenue,
        });
      } catch (fallbackError) {
        console.error('Error fetching fallback data:', fallbackError);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-1">Welcome back! Here's what's happening with your store.</p>
        </div>
        <button
          onClick={logout}
          className="mt-4 sm:mt-0 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors duration-200 text-sm font-medium"
        >
          Logout
        </button>
      </div>

      {/* Stats Cards */}
      <StatsCards stats={stats} loading={loading} />

      {/* Charts and Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <LatestOrders orders={orders} loading={loading} />
        <OrdersChart loading={loading} />
      </div>

      {/* Additional Info */}
      <div className="bg-gray-50 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <button className="p-4 bg-white rounded-lg border border-gray-200 hover:border-pink-300 hover:shadow-sm transition-all duration-200 text-left">
            <div className="text-sm font-medium text-gray-900">Add Product</div>
            <div className="text-xs text-gray-500 mt-1">Create a new product listing</div>
          </button>
          <button className="p-4 bg-white rounded-lg border border-gray-200 hover:border-pink-300 hover:shadow-sm transition-all duration-200 text-left">
            <div className="text-sm font-medium text-gray-900">View Orders</div>
            <div className="text-xs text-gray-500 mt-1">Manage customer orders</div>
          </button>
          <button className="p-4 bg-white rounded-lg border border-gray-200 hover:border-pink-300 hover:shadow-sm transition-all duration-200 text-left">
            <div className="text-sm font-medium text-gray-900">Analytics</div>
            <div className="text-xs text-gray-500 mt-1">View detailed reports</div>
          </button>
        </div>
      </div>
    </div>
  );
}
