const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema(
	{
		product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
		quantity: { type: Number, required: true, min: 1 },
		priceAtOrder: { type: Number, required: true },
	},
	{ _id: false }
);

const orderSchema = new mongoose.Schema(
	{
		items: { type: [orderItemSchema], required: true },
		customerName: { type: String, required: true },
		phone: { type: String, required: true },
		address: { type: String, required: true },
		notes: { type: String },
		status: { type: String, enum: ['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'], default: 'Pending' },
		totalAmount: { type: Number, required: true },
	},
	{ timestamps: true }
);

const Order = mongoose.model('Order', orderSchema);
module.exports = Order;
