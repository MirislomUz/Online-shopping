// Vaqtinchalik test mahsulotlar (ombordagi stock tekshiruvi uchun)
const products = [
  { id: 1, name: 'Simsiz quloqchin', price: 450000, stock: 15 },
  { id: 2, name: 'Mexanik klaviatura', price: 620000, stock: 10 },
  { id: 3, name: 'Paxta futbolka', price: 120000, stock: 30 },
  { id: 4, name: 'Clean Code (Robert Martin)', price: 180000, stock: 12 }
];

// Foydalanuvchilar savatchasi (in-memory)
let cartItems = [];
let nextCartId = 1;

// Yordamchi funksiya: joriy foydalanuvchi ID sini olish (JWT ulansa req.user.id dan oladi)
const getUserId = (req) => {
  return (req.user && req.user.id) || Number(req.headers['x-user-id']) || 1;
};

// 1. GET /api/cart — Foydalanuvchi savatchasini ko'rish
exports.getCart = (req, res) => {
  const userId = getUserId(req);
  const userCart = cartItems
    .filter((item) => item.user_id === userId)
    .map((item) => {
      const product = products.find((p) => p.id === item.product_id);
      return {
        id: item.id,
        product_id: item.product_id,
        name: product ? product.name : 'Noma’lum mahsulot',
        price: product ? product.price : 0,
        quantity: item.quantity,
        subtotal: product ? product.price * item.quantity : 0
      };
    });

  const totalAmount = userCart.reduce((sum, item) => sum + item.subtotal, 0);

  res.status(200).json({
    items: userCart,
    totalAmount
  });
};

// 2. POST /api/cart — Savatchaga mahsulot qo'shish
exports.addToCart = (req, res) => {
  const userId = getUserId(req);
  const { product_id, quantity } = req.body;
  const qty = Number(quantity) || 1;

  if (!product_id || qty <= 0) {
    return res.status(400).json({ message: "product_id va musbat quantity kiritilishi shart" });
  }

  const product = products.find((p) => p.id === Number(product_id));
  if (!product) {
    return res.status(404).json({ message: "Mahsulot topilmadi" });
  }

  const existingItem = cartItems.find(
    (item) => item.user_id === userId && item.product_id === product.id
  );

  const newQuantity = existingItem ? existingItem.quantity + qty : qty;

  // Ombordagi qoldiqdan ko'p qo'shishni tekshirish
  if (newQuantity > product.stock) {
    return res.status(400).json({
      message: `Omborda yetarli mahsulot yo'q. Mavjud: ${product.stock} dona`
    });
  }

  if (existingItem) {
    existingItem.quantity = newQuantity;
    return res.status(200).json({ message: "Savatchadagi soni yangilandi", item: existingItem });
  }

  const newItem = {
    id: nextCartId++,
    user_id: userId,
    product_id: product.id,
    quantity: qty
  };
  cartItems.push(newItem);

  res.status(201).json({ message: "Mahsulot savatchaga qo'shildi", item: newItem });
};

// 3. PATCH /api/cart/:id — Savatchadagi mahsulot sonini o'zgartirish
exports.updateCartItem = (req, res) => {
  const userId = getUserId(req);
  const id = Number(req.params.id);
  const qty = Number(req.body.quantity);

  if (!qty || qty <= 0) {
    return res.status(400).json({ message: "Miqdor (quantity) 1 dan kam bo'lmasligi kerak" });
  }

  const item = cartItems.find((i) => i.id === id && i.user_id === userId);
  if (!item) {
    return res.status(404).json({ message: "Savatchada bunday element topilmadi" });
  }

  const product = products.find((p) => p.id === item.product_id);
  if (product && qty > product.stock) {
    return res.status(400).json({
      message: `Omborda faqat ${product.stock} dona mavjud`
    });
  }

  item.quantity = qty;
  res.status(200).json({ message: "Miqdor yangilandi", item });
};

// 4. DELETE /api/cart/:id — Savatchadan elementni o'chirish
exports.removeCartItem = (req, res) => {
  const userId = getUserId(req);
  const id = Number(req.params.id);

  const index = cartItems.findIndex((i) => i.id === id && i.user_id === userId);
  if (index === -1) {
    return res.status(404).json({ message: "Savatchada bunday element topilmadi" });
  }

  cartItems.splice(index, 1);
  res.status(200).json({ message: "Mahsulot savatchadan o'chirildi" });
};