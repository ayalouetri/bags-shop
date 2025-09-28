const dotenv = require('dotenv');
const path = require('path');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Product = require('../models/Product');
const User = require('../models/User');
const connectDb = require('../utils/connectDb');

dotenv.config({ path: path.join(process.cwd(), '.env') });

async function run() {
	await connectDb();

	const adminEmail = process.env.ADMIN_EMAIL || 'admin@example.com';
	const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';

	const existing = await User.findOne({ email: adminEmail });
	if (!existing) {
		const passwordHash = await bcrypt.hash(adminPassword, 10);
		await User.create({ email: adminEmail, passwordHash, role: 'admin' });
		console.log('Admin user created:', adminEmail);
	} else {
		console.log('Admin user exists');
	}

	const count = await Product.countDocuments();
	if (count === 0) {
		await Product.insertMany([
			{
				title: 'Classic Leather Tote',
				description: 'Premium leather tote bag with spacious interior and minimalist design.',
				price: 89.99,
				imageUrl: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa',
			},
			{
				title: 'Canvas Messenger',
				description: 'Durable canvas messenger bag perfect for daily commute.',
				price: 59.99,
				imageUrl: 'https://images.unsplash.com/photo-1512436991641-6745cdb1723f',
			},
			{
				title: 'Evening Clutch',
				description: 'Elegant clutch for special occasions with magnetic closure.',
				price: 39.99,
				imageUrl: 'https://images.unsplash.com/photo-1616002854519-015d8c5f1f17',
			},
		]);
		console.log('Seed products inserted');
	} else {
		console.log('Products already present, skipping seeding');
	}

	await mongoose.disconnect();
	console.log('Seed complete');
}

run().catch((e) => {
	console.error(e);
	process.exit(1);
});
