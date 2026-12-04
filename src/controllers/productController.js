// Vaqtinchalik mahsulotlar bazasi (Issue #2 DB ulanganda bazadan olinadi)
let products = [
  {
    id: 1,
    name: 'iPhone 15 Pro',
    description: '256GB, Natural Titanium',
    price: 1150,
    stock: 10,
    category_id: 1,
    image_url: 'https://placehold.co/300x200?text=iPhone+15+Pro'
  },
  {
    id: 2,
    name: 'MacBook Air M2',
    description: '13-inch, 8GB RAM, 256GB SSD',
    price: 999,
    stock: 5,
    category_id: 1,
    image_url: 'https://placehold.co/300x200?text=MacBook+Air'
  },
  {
    id: 3,
    name: 'Klassik Futbolka',
    description: '100% paxta, qora rang',
    price: 25,
    stock: 30,
    category_id: 2,
    image_url: 'https://placehold.co/300x200?text=T-Shirt'
  }
];
let nextProductId = 4;

// 1. Barcha mahsulotlarni olish + filter va qidiruv (GET /api/products)
const getAllProducts = (req, res) => {
  const { category_id, search } = req.query;
  let result = [...products];

  // Kategoriya bo'yicha filtrlash (?category_id=1)
  if (category_id) {
    const catId = parseInt(category_id);
    result = result.filter(p => p.category_id === catId);
  }

  // Nomi bo'yicha qidirish (?search=iphone)
  if (search) {
    const keyword = search.toLowerCase().trim();
    result = result.filter(p => p.name.toLowerCase().includes(keyword));
  }

  res.status(200).json(result);
};

// 2. Bitta mahsulotni ID bo'yicha olish (GET /api/products/:id)
const getProductById = (req, res) => {
  const id = parseInt(req.params.id);
  const product = products.find(p => p.id === id);

  if (!product) {
    return res.status(404).json({ message: 'Mahsulot topilmadi' });
  }

  res.status(200).json(product);
};

// 3. Yangi mahsulot qo'shish (POST /api/products)
const createProduct = (req, res) => {
  const { name, description, price, stock, category_id, image_url } = req.body;

  // Majburiy maydonlarni tekshirish
  if (!name || price === undefined || stock === undefined || !category_id) {
    return res.status(400).json({
      message: 'name, price, stock va category_id maydonlari majburiy'
    });
  }

  if (Number(price) < 0 || Number(stock) < 0) {
    return res.status(400).json({
      message: 'Narx (price) va soni (stock) manfiy bo\'lishi mumkin emas'
    });
  }

  const newProduct = {
    id: nextProductId++,
    name: name.trim(),
    description: description ? description.trim() : '',
    price: Number(price),
    stock: parseInt(stock),
    category_id: parseInt(category_id),
    image_url: image_url ? image_url.trim() : ''
  };

  products.push(newProduct);
  res.status(201).json(newProduct);
};

// 4. Mahsulotni yangilash (PUT /api/products/:id)
const updateProduct = (req, res) => {
  const id = parseInt(req.params.id);
  const product = products.find(p => p.id === id);

  if (!product) {
    return res.status(404).json({ message: 'Mahsulot topilmadi' });
  }

  const { name, description, price, stock, category_id, image_url } = req.body;

  if (price !== undefined && Number(price) < 0) {
    return res.status(400).json({ message: 'Narx manfiy bo\'lishi mumkin emas' });
  }
  if (stock !== undefined && Number(stock) < 0) {
    return res.status(400).json({ message: 'Ombordagi soni manfiy bo\'lishi mumkin emas' });
  }

  if (name !== undefined) product.name = name.trim();
  if (description !== undefined) product.description = description.trim();
  if (price !== undefined) product.price = Number(price);
  if (stock !== undefined) product.stock = parseInt(stock);
  if (category_id !== undefined) product.category_id = parseInt(category_id);
  if (image_url !== undefined) product.image_url = image_url.trim();

  res.status(200).json(product);
};

// 5. Mahsulotni o'chirish (DELETE /api/products/:id)
const deleteProduct = (req, res) => {
  const id = parseInt(req.params.id);
  const index = products.findIndex(p => p.id === id);

  if (index === -1) {
    return res.status(404).json({ message: 'Mahsulot topilmadi' });
  }

  const deleted = products.splice(index, 1)[0];
  res.status(200).json({ message: 'Mahsulot o\'chirildi', product: deleted });
};

// Issue #6 (Orders) mahsulotlarni o'qishi va stock'ni kamaytirishi uchun eksport qilamiz
module.exports = {
  products,
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
};