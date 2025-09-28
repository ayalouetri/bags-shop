const router = require('express').Router();
const { listProducts, getProduct, createProduct, updateProduct, deleteProduct } = require('../controllers/productController');
const { adminOnly } = require('../middleware/auth');

// public
router.get('/', listProducts);
router.get('/:id', getProduct);

// admin
router.post('/', adminOnly, createProduct);
router.put('/:id', adminOnly, updateProduct);
router.delete('/:id', adminOnly, deleteProduct);

module.exports = router;
