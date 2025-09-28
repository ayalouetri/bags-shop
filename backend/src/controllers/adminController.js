const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');

async function getAdminStats(req, res, next) {
  try {
    // Get counts from database
    const totalUsers = await User.countDocuments();
    const totalProducts = await Product.countDocuments();
    const totalOrders = await Order.countDocuments();
    
    // Calculate total revenue
    const revenueResult = await Order.aggregate([
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$totalAmount' }
        }
      }
    ]);
    
    const revenue = revenueResult.length > 0 ? revenueResult[0].totalRevenue : 0;
    
    // Mock total visitors (in real app, this would come from analytics)
    const totalVisitors = Math.floor(Math.random() * 1000) + 500;
    
    res.json({
      totalUsers,
      totalProducts,
      totalOrders,
      revenue,
      totalVisitors
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { getAdminStats };
