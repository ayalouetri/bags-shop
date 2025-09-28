const router = require('express').Router();
const { getAdminStats } = require('../controllers/adminController');
const { adminOnly } = require('../middleware/auth');

router.get('/stats', adminOnly, getAdminStats);

module.exports = router;
