const express = require('express');
const router = express.Router();
const {
  createOrder,
  getAllOrders,
  getMyOrders,
  getOrderById,
  updateOrderStatus
} = require('../controllers/orderController');

// Muhim: /my marshruti /:id dan OLDIN turishi shart, aks holda Express "my" ni ID deb o'ylaydi
router.get('/my', getMyOrders);
router.get('/', getAllOrders);
router.get('/:id', getOrderById);
router.post('/', createOrder);
router.put('/:id/status', updateOrderStatus);

module.exports = router;