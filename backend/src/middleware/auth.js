const jwt = require('jsonwebtoken');

function adminOnly(req, res, next) {
	const auth = req.headers.authorization || '';
	const token = auth.startsWith('Bearer ') ? auth.slice(7) : null;
	if (!token) return res.status(401).json({ message: 'Unauthorized' });
	try {
		const payload = jwt.verify(token, process.env.JWT_SECRET || 'changeme');
		if (payload.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
		req.user = payload;
		next();
	} catch (e) {
		return res.status(401).json({ message: 'Unauthorized' });
	}
}

module.exports = { adminOnly };
