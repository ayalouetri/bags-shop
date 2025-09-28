const Product = require('../models/Product');

async function listProducts(req, res, next) {
	try {
		const products = await Product.find().sort({ createdAt: -1 });
		res.json(products);
	} catch (e) {
		next(e);
	}
}

async function getProduct(req, res, next) {
	try {
		const product = await Product.findById(req.params.id);
		if (!product) return res.status(404).json({ message: 'Product not found' });
		res.json(product);
	} catch (e) {
		next(e);
	}
}

async function createProduct(req, res, next) {
	try {
		const { title, description, price, imageUrl, inStock } = req.body;
		const product = await Product.create({ title, description, price, imageUrl, inStock });
		res.status(201).json(product);
	} catch (e) {
		next(e);
	}
}

async function updateProduct(req, res, next) {
	try {
		const { title, description, price, imageUrl, inStock } = req.body;
		const product = await Product.findByIdAndUpdate(
			req.params.id,
			{ title, description, price, imageUrl, inStock },
			{ new: true }
		);
		if (!product) return res.status(404).json({ message: 'Product not found' });
		res.json(product);
	} catch (e) {
		next(e);
	}
}

async function deleteProduct(req, res, next) {
	try {
		const product = await Product.findByIdAndDelete(req.params.id);
		if (!product) return res.status(404).json({ message: 'Product not found' });
		res.json({ message: 'Deleted' });
	} catch (e) {
		next(e);
	}
}

module.exports = { listProducts, getProduct, createProduct, updateProduct, deleteProduct };
