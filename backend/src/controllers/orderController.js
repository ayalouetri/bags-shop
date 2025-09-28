const Order = require('../models/Order');
const Product = require('../models/Product');

async function createOrder(req, res, next) {
	try {
		const { items, customerName, phone, address, notes } = req.body;
		if (!Array.isArray(items) || items.length === 0) return res.status(400).json({ message: 'No items' });

		// Compute total and validate products
		let total = 0;
		const normalizedItems = [];
		for (const it of items) {
			const product = await Product.findById(it.productId);
			if (!product) return res.status(400).json({ message: 'Invalid product in cart' });
			const quantity = Math.max(1, parseInt(it.quantity || 1, 10));
			total += product.price * quantity;
			normalizedItems.push({ product: product._id, quantity, priceAtOrder: product.price });
		}

		const order = await Order.create({
			items: normalizedItems,
			customerName,
			phone,
			address,
			notes,
			status: 'Pending',
			totalAmount: total,
		});
		res.status(201).json(order);
	} catch (e) {
		next(e);
	}
}

async function listOrders(req, res, next) {
	try {
		const orders = await Order.find().sort({ createdAt: -1 }).populate('items.product');
		res.json(orders);
	} catch (e) {
		next(e);
	}
}

async function updateOrderStatus(req, res, next) {
	try {
		const { status } = req.body;
		const order = await Order.findByIdAndUpdate(
			req.params.id,
			{ status },
			{ new: true }
		).populate('items.product');
		if (!order) return res.status(404).json({ message: 'Order not found' });
		res.json(order);
	} catch (e) {
		next(e);
	}
}

async function getMonthlyOrderStats(req, res, next) {
	try {
		const monthlyStats = await Order.aggregate([
			{
				$group: {
					_id: { $month: '$createdAt' },
					count: { $sum: 1 }
				}
			},
			{
				$sort: { _id: 1 }
			}
		]);

		// Create a fixed 12-element array (Jan = 1, Dec = 12)
		const result = Array.from({ length: 12 }, (_, index) => {
			const month = index + 1;
			const found = monthlyStats.find(stat => stat._id === month);
			return {
				month: new Date(2024, index, 1).toLocaleDateString('en-US', { month: 'short' }),
				orders: found ? found.count : 0
			};
		});

		res.json(result);
	} catch (e) {
		next(e);
	}
}

module.exports = { createOrder, listOrders, updateOrderStatus, getMonthlyOrderStats };