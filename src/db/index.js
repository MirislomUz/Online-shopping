const Database = require('better-sqlite3');
const path = require('path');

// Loyiha ildizida shop.db bazasini yaratish yoki ochish
const dbPath = path.join(__dirname, '../../shop.db');
const db = new Database(dbPath);

// Tashqi kalitlar (FOREIGN KEY) va tezkor ishlash (WAL) rejimini yoqish
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// 1. Foydalanuvchilar jadvali (users)
// CHECK(role IN ('customer', 'admin')) — faqat shu 2 ta rolga ruxsat beradi
// email UNIQUE — bir xil email bilan ikki marta ro'yxatdan o'tishni taqiqlaydi
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'customer' CHECK(role IN ('customer', 'admin'))
  );

  -- 2. Kategoriyalar jadvali (categories)
  CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE
  );

  -- 3. Mahsulotlar jadvali (products)
  -- REFERENCES categories(id) — mavjud bo'lmagan kategoriyaga mahsulot ulashni taqiqlaydi
  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    price REAL NOT NULL CHECK(price >= 0),
    stock INTEGER NOT NULL DEFAULT 0 CHECK(stock >= 0),
    is_active INTEGER NOT NULL DEFAULT 1 CHECK(is_active IN (0, 1))
  );

  -- 4. Savatcha elementlari (cart_items)
  -- UNIQUE(user_id, product_id) — bir foydalanuvchi savatchasida bitta mahsulot 2 qator bo'lib qolmasligi uchun
  CREATE TABLE IF NOT EXISTS cart_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    quantity INTEGER NOT NULL CHECK(quantity > 0),
    UNIQUE(user_id, product_id)
  );

  -- 5. Buyurtmalar jadvali (orders)
  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'confirmed', 'shipped', 'delivered', 'cancelled')),
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  -- 6. Buyurtma tarkibidagi mahsulotlar (order_items)
  CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id INTEGER NOT NULL REFERENCES products(id),
    quantity INTEGER NOT NULL CHECK(quantity > 0),
    unit_price REAL NOT NULL CHECK(unit_price >= 0)
  );
`);

module.exports = db;