let products = [
  { id: 1, name: 'Olma', description: 'Yangi va shirin qizil olma (1 kg)', price: 18000, stock: 40, category_id: 1, image_url: 'img/olma.png' },
  { id: 2, name: 'Banan', description: 'Sifatli import banan (1 kg)', price: 24000, stock: 35, category_id: 1, image_url: 'img/banan.png' },
  { id: 3, name: 'Apelsin', description: 'Vitaminlarga boy suvli apelsin (1 kg)', price: 26000, stock: 25, category_id: 1, image_url: 'img/apelsin.png' },
  { id: 4, name: 'Uzum', description: 'Shirali qora uzum (1 kg)', price: 22000, stock: 20, category_id: 1, image_url: 'img/uzum.png' },
  { id: 5, name: 'Pomidor', description: 'Mahalliy issiqxona pomidori (1 kg)', price: 15000, stock: 50, category_id: 2, image_url: 'img/pomidor.png' },
  { id: 6, name: 'Bodring', description: 'Tarsillama yangi bodring (1 kg)', price: 14000, stock: 45, category_id: 2, image_url: 'img/bodring.png' },
  { id: 7, name: "Mol go'shti", description: "Suyaksiz yangi mol go'shti (1 kg)", price: 95000, stock: 15, category_id: 3, image_url: 'img/mol-goshti.png' },
  { id: 8, name: "Tovuq go'shti", description: "Muzlatilmagan yangi tovuq go'shti (1 kg)", price: 38000, stock: 25, category_id: 3, image_url: 'img/tovuq.png' },
  { id: 9, name: 'Kalbasa', description: "Dudlangan sifatli mol go'shti kalbasasi", price: 65000, stock: 18, category_id: 3, image_url: 'img/kalbasa.png' },
  { id: 10, name: 'Coca-Cola', description: 'Gazlangan ichimlik (1.5 L)', price: 14000, stock: 60, category_id: 4, image_url: 'img/cola.png' },
  { id: 11, name: 'Suv', description: 'Gazsiz ichimlik suvi (1.5 L)', price: 5000, stock: 100, category_id: 4, image_url: 'img/suv.png' },
  { id: 12, name: 'Shokolad', description: 'Sutli plitka shokolad (100 g)', price: 16000, stock: 40, category_id: 5, image_url: 'img/shokolad.png' }
];
let nextProductId = 13;

const getAllProducts = (req, res) => {
  const { category_id, search } = req.query;
  let result = [...products];

  if (category_id) {
    const catId = parseInt(category_id);
    result = result.filter(p => p.category_id === catId);
  }

  if (search) {
    const keyword = search.toLowerCase().trim();
    result = result.filter(p => p.name.toLowerCase().includes(keyword));
  }

  res.status(200).json(result);
};

const getProductById = (req, res) => {
  const id = parseInt(req.params.id);
  const product = products.find(p => p.id === id);

  if (!product) {
    return res.status(404).json({ message: 'Mahsulot topilmadi' });
  }

  res.status(200).json(product);
};

const createProduct = (req, res) => {
  const { name, description, price, stock, category_id, image_url } = req.body;

  if (!name || price === undefined || stock === undefined || !category_id) {
    return res.status(400).json({
      message: 'name, price, stock va category_id maydonlari majburiy'
    });
  }

  if (Number(price) < 0 || Number(stock) < 0) {
    return res.status(400).json({
      message: "Narx (price) va soni (stock) manfiy bo'lishi mumkin emas"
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

const updateProduct = (req, res) => {
  const id = parseInt(req.params.id);
  const product = products.find(p => p.id === id);

  if (!product) {
    return res.status(404).json({ message: 'Mahsulot topilmadi' });
  }

  const { name, description, price, stock, category_id, image_url } = req.body;

  if (price !== undefined && Number(price) < 0) {
    return res.status(400).json({ message: "Narx manfiy bo'lishi mumkin emas" });
  }
  if (stock !== undefined && Number(stock) < 0) {
    return res.status(400).json({ message: "Ombordagi soni manfiy bo'lishi mumkin emas" });
  }

  if (name !== undefined) product.name = name.trim();
  if (description !== undefined) product.description = description.trim();
  if (price !== undefined) product.price = Number(price);
  if (stock !== undefined) product.stock = parseInt(stock);
  if (category_id !== undefined) product.category_id = parseInt(category_id);
  if (image_url !== undefined) product.image_url = image_url.trim();

  res.status(200).json(product);
};

const deleteProduct = (req, res) => {
  const id = parseInt(req.params.id);
  const index = products.findIndex(p => p.id === id);

  if (index === -1) {
    return res.status(404).json({ message: 'Mahsulot topilmadi' });
  }

  const deleted = products.splice(index, 1)[0];
  res.status(200).json({ message: "Mahsulot o'chirildi", product: deleted });
};

module.exports = {
  products,
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
};