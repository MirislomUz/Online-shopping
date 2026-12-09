const bcrypt = require('bcryptjs');
const db = require('./index');

// db.transaction — barcha ma'lumotlarni bitta yaxlit operatsiyada yozadi;
// agar o'rtada bitta xato chiqsa, hammasini orqaga qaytaradi (ROLLBACK)
const seedDatabase = db.transaction(() => {
  // Avval eski test ma'lumotlarni tozalaymiz (qayta ishga tushirganda dublikat bo'lmasligi uchun)
  db.exec(`
    DELETE FROM order_items;
    DELETE FROM orders;
    DELETE FROM cart_items;
    DELETE FROM products;
    DELETE FROM categories;
    DELETE FROM users;
    DELETE FROM sqlite_sequence;
  `);

  // 1. Test foydalanuvchilar (admin va customer)
  const insertUser = db.prepare(
    'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)'
  );
  const adminHash = bcrypt.hashSync('admin123', 10);
  const customerHash = bcrypt.hashSync('customer123', 10);

  insertUser.run('Admin User', 'admin@shop.uz', adminHash, 'admin');
  insertUser.run('Ali Valiyev', 'customer@shop.uz', customerHash, 'customer');

  // 2. Test kategoriyalar
  const insertCategory = db.prepare('INSERT INTO categories (name) VALUES (?)');
  const cat1 = insertCategory.run('Elektronika').lastInsertRowid;
  const cat2 = insertCategory.run('Kiyim-kechak').lastInsertRowid;
  const cat3 = insertCategory.run('Kitoblar').lastInsertRowid;

  // 3. Test mahsulotlar
  const insertProduct = db.prepare(
    'INSERT INTO products (category_id, name, description, price, stock, is_active) VALUES (?, ?, ?, ?, ?, ?)'
  );

  insertProduct.run(cat1, 'Simsiz quloqchin', 'Shovqinni kamaytiruvchi Bluetooth 5.3 quloqchin', 450000, 15, 1);
  insertProduct.run(cat1, 'Mexanik klaviatura', 'RGB yoritgichli ixcham dasturchilar klaviaturasi', 620000, 10, 1);
  insertProduct.run(cat2, 'Paxta futbolka', '100% tabiiy paxtadan tikilgan qora futbolka', 120000, 30, 1);
  insertProduct.run(cat3, 'Clean Code (Robert Martin)', 'Toza va tushunarli kod yozish san’ati', 180000, 12, 1);
});

seedDatabase();
console.log("Baza test ma'lumotlari bilan to'ldirildi.");