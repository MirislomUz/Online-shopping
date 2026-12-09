// Vaqtinchalik ma'lumotlar (Issue #2 DB ulanganda bazadan olinadi)
let categories = [
  { id: 1, name: 'Elektronika', description: 'Telefonlar, noutbuklar va gadjetlar' },
  { id: 2, name: 'Kiyim-kechak', description: 'Erkaklar va ayollar kiyimlari' }
];
let nextId = 3;

// 1. Barcha kategoriyalarni olish (GET /api/categories)
const getAllCategories = (req, res) => {
  res.status(200).json(categories);
};

// 2. Bitta kategoriyani ID bo'yicha olish (GET /api/categories/:id)
const getCategoryById = (req, res) => {
  const id = parseInt(req.params.id);
  const category = categories.find(c => c.id === id);

  if (!category) {
    return res.status(404).json({ message: 'Kategoriya topilmadi' });
  }

  res.status(200).json(category);
};

// 3. Yangi kategoriya qo'shish (POST /api/categories)
const createCategory = (req, res) => {
  const { name, description } = req.body;

  if (!name || name.trim() === '') {
    return res.status(400).json({ message: 'Kategoriya nomi kiritilishi shart' });
  }

  const newCategory = {
    id: nextId++,
    name: name.trim(),
    description: description ? description.trim() : ''
  };

  categories.push(newCategory);
  res.status(201).json(newCategory);
};

// 4. Kategoriyani yangilash (PUT /api/categories/:id)
const updateCategory = (req, res) => {
  const id = parseInt(req.params.id);
  const category = categories.find(c => c.id === id);

  if (!category) {
    return res.status(404).json({ message: 'Kategoriya topilmadi' });
  }

  const { name, description } = req.body;
  if (name !== undefined) {
    if (name.trim() === '') {
      return res.status(400).json({ message: 'Kategoriya nomi bo\'sh bo\'lishi mumkin emas' });
    }
    category.name = name.trim();
  }
  if (description !== undefined) {
    category.description = description.trim();
  }

  res.status(200).json(category);
};

// 5. Kategoriyani o'chirish (DELETE /api/categories/:id)
const deleteCategory = (req, res) => {
  const id = parseInt(req.params.id);
  const index = categories.findIndex(c => c.id === id);

  if (index === -1) {
    return res.status(404).json({ message: 'Kategoriya topilmadi' });
  }

  const deleted = categories.splice(index, 1)[0];
  res.status(200).json({ message: 'Kategoriya o\'chirildi', category: deleted });
};

module.exports = {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory
};