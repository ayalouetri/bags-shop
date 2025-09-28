const router = require('express').Router();
const { createOrder, listOrders, updateOrderStatus, getMonthlyOrderStats } = require('../controllers/orderController');
const { adminOnly } = require('../middleware/auth');

// public create
router.post('/', createOrder);

// admin
router.get('/', adminOnly, listOrders);
router.put('/:id/status', adminOnly, updateOrderStatus);
router.get('/monthly-stats', adminOnly, getMonthlyOrderStats);

module.exports = router;
