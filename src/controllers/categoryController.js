let categories = [
  { id: 1, name: 'Mevalar', description: 'Yangi va shirin mavsumiy mevalar' },
  { id: 2, name: 'Sabzavotlar', description: 'Mahalliy va yangi sabzavotlar' },
  { id: 3, name: "Go'sht va kalbasalar", description: "Sifatli go'sht mahsulotlari va kalbasalar" },
  { id: 4, name: 'Ichimliklar', description: 'Gazlangan va gazsiz ichimliklar' },
  { id: 5, name: 'Shirinliklar', description: 'Shokolad va qandolat mahsulotlari' }
];
let nextId = 6;

const getAllCategories = (req, res) => {
  res.status(200).json(categories);
};

const getCategoryById = (req, res) => {
  const id = parseInt(req.params.id);
  const category = categories.find(c => c.id === id);

  if (!category) {
    return res.status(404).json({ message: 'Kategoriya topilmadi' });
  }

  res.status(200).json(category);
};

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

const updateCategory = (req, res) => {
  const id = parseInt(req.params.id);
  const category = categories.find(c => c.id === id);

  if (!category) {
    return res.status(404).json({ message: 'Kategoriya topilmadi' });
  }

  const { name, description } = req.body;
  if (name !== undefined) {
    if (name.trim() === '') {
      return res.status(400).json({ message: "Kategoriya nomi bo'sh bo'lishi mumkin emas" });
    }
    category.name = name.trim();
  }
  if (description !== undefined) {
    category.description = description.trim();
  }

  res.status(200).json(category);
};

const deleteCategory = (req, res) => {
  const id = parseInt(req.params.id);
  const index = categories.findIndex(c => c.id === id);

  if (index === -1) {
    return res.status(404).json({ message: 'Kategoriya topilmadi' });
  }

  const deleted = categories.splice(index, 1)[0];
  res.status(200).json({ message: "Kategoriya o'chirildi", category: deleted });
};

module.exports = {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory
};