const bcrypt = require('bcryptjs');
const db = require('./index');

const seedDatabase = db.transaction(() => {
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

  // 2. Test kategoriyalar (frontend/img ga mos)
  const insertCategory = db.prepare('INSERT INTO categories (name) VALUES (?)');
  const cat1 = insertCategory.run('Mevalar').lastInsertRowid;
  const cat2 = insertCategory.run('Sabzavotlar').lastInsertRowid;
  const cat3 = insertCategory.run("Go'sht va kalbasalar").lastInsertRowid;
  const cat4 = insertCategory.run('Ichimliklar').lastInsertRowid;
  const cat5 = insertCategory.run('Shirinliklar').lastInsertRowid;

  // 3. Test mahsulotlar
  const insertProduct = db.prepare(
    'INSERT INTO products (category_id, name, description, price, stock, is_active) VALUES (?, ?, ?, ?, ?, ?)'
  );

  insertProduct.run(cat1, 'Olma', 'Yangi va shirin qizil olma (1 kg)', 18000, 40, 1);
  insertProduct.run(cat1, 'Banan', 'Sifatli import banan (1 kg)', 24000, 35, 1);
  insertProduct.run(cat1, 'Apelsin', 'Vitaminlarga boy suvli apelsin (1 kg)', 26000, 25, 1);
  insertProduct.run(cat1, 'Uzum', 'Shirali qora uzum (1 kg)', 22000, 20, 1);
  insertProduct.run(cat2, 'Pomidor', 'Mahalliy issiqxona pomidori (1 kg)', 15000, 50, 1);
  insertProduct.run(cat2, 'Bodring', 'Tarsillama yangi bodring (1 kg)', 14000, 45, 1);
  insertProduct.run(cat3, "Mol go'shti", "Suyaksiz yangi mol go'shti (1 kg)", 95000, 15, 1);
  insertProduct.run(cat3, "Tovuq go'shti", "Muzlatilmagan yangi tovuq go'shti (1 kg)", 38000, 25, 1);
  insertProduct.run(cat3, 'Kalbasa', "Dudlangan sifatli mol go'shti kalbasasi", 65000, 18, 1);
  insertProduct.run(cat4, 'Coca-Cola', 'Gazlangan ichimlik (1.5 L)', 14000, 60, 1);
  insertProduct.run(cat4, 'Suv', 'Gazsiz ichimlik suvi (1.5 L)', 5000, 100, 1);
  insertProduct.run(cat5, 'Shokolad', 'Sutli plitka shokolad (100 g)', 16000, 40, 1);
});

seedDatabase();
console.log("Baza oziq-ovqat test ma'lumotlari bilan to'ldirildi.");