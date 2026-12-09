const { products } = require('./productController');

// Vaqtinchalik buyurtmalar ro'yxati (Issue #2 DB ulanganda bazadan olinadi)
let orders = [];
let nextOrderId = 1;

// 1. Yangi buyurtma yaratish + Stock tekshirish (POST /api/orders)
const createOrder = (req, res) => {
  // Issue #3 (JWT Auth) ulanganda user_id token ichidan (req.user.id) olinadi
  const user_id = req.user ? req.user.id : (req.body.user_id || 1);
  const { items } = req.body; // [{ product_id: 1, quantity: 2 }, ...]

  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({
      message: 'Buyurtma uchun kamida bitta mahsulot (items) yuborilishi shart'
    });
  }

  let totalPrice = 0;
  const orderItems = [];

  // 1-BOSQICH: Avval BARCHA mahsulotlar mavjudligi va stock yetarliligini tekshiramiz
  for (const item of items) {
    const productId = parseInt(item.product_id);
    const quantity = parseInt(item.quantity);

    if (!productId || !quantity || quantity <= 0) {
      return res.status(400).json({
        message: 'Har bir mahsulot uchun to\'g\'ri product_id va musbat quantity kiriting'
      });
    }

    const product = products.find(p => p.id === productId);
    if (!product) {
      return res.status(404).json({
        message: `ID=${productId} bo'lgan mahsulot topilmadi`
      });
    }

    // Asosiy STOCK CHECK mantiqi
    if (product.stock < quantity) {
      return res.status(400).json({
        message: `"${product.name}" mahsulotidan omborda yetarli emas. Mavjud: ${product.stock} dona, so'raldi: ${quantity} dona`
      });
    }

    const itemTotal = product.price * quantity;
    totalPrice += itemTotal;

    orderItems.push({
      product_id: product.id,
      product_name: product.name,
      price: product.price,
      quantity,
      subtotal: itemTotal
    });
  }

  // 2-BOSQICH: Hammasi yetarli bo'lgandan keyingina ombordagi stock'ni kamaytiramiz
  for (const item of orderItems) {
    const product = products.find(p => p.id === item.product_id);
    product.stock -= item.quantity;
  }

  // 3-BOSQICH: Buyurtmani saqlash
  const newOrder = {
    id: nextOrderId++,
    user_id,
    items: orderItems,
    total_price: totalPrice,
    status: 'pending', // pending -> confirmed -> shipped -> delivered -> cancelled
    created_at: new Date().toISOString()
  };

  orders.push(newOrder);
  res.status(201).json(newOrder);
};

// 2. Barcha buyurtmalarni olish (GET /api/orders)
const getAllOrders = (req, res) => {
  res.status(200).json(orders);
};

// 3. Foydalanuvchining o'z buyurtmalarini olish (GET /api/orders/my)
const getMyOrders = (req, res) => {
  const user_id = req.user ? req.user.id : parseInt(req.query.user_id || 1);
  const myOrders = orders.filter(o => o.user_id === user_id);
  res.status(200).json(myOrders);
};

// 4. Bitta buyurtmani ID bo'yicha olish (GET /api/orders/:id)
const getOrderById = (req, res) => {
  const id = parseInt(req.params.id);
  const order = orders.find(o => o.id === id);

  if (!order) {
    return res.status(404).json({ message: 'Buyurtma topilmadi' });
  }

  res.status(200).json(order);
};

// 5. Buyurtma holatini (status) yangilash (PUT /api/orders/:id/status)
const updateOrderStatus = (req, res) => {
  const id = parseInt(req.params.id);
  const { status } = req.body;
  const allowedStatuses = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];

  if (!allowedStatuses.includes(status)) {
    return res.status(400).json({
      message: `Noto'g'ri status. Ruxsat etilgan qiymatlar: ${allowedStatuses.join(', ')}`
    });
  }

  const order = orders.find(o => o.id === id);
  if (!order) {
    return res.status(404).json({ message: 'Buyurtma topilmadi' });
  }

  // Agar buyurtma bekor qilinsa (cancelled), mahsulotlarni omborga qaytaramiz
  if (status === 'cancelled' && order.status !== 'cancelled') {
    for (const item of order.items) {
      const product = products.find(p => p.id === item.product_id);
      if (product) {
        product.stock += item.quantity;
      }
    }
  }

  order.status = status;
  res.status(200).json(order);
};

module.exports = {
  createOrder,
  getAllOrders,
  getMyOrders,
  getOrderById,
  updateOrderStatus
};