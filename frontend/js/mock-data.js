// Soxta (mock) backend: server tayyor bo'lmaguncha api.js shu fayldan javob oladi.
// Ma'lumotlar faqat xotirada turadi — sahifa yangilansa boshlang'ich holatga qaytadi.
import { MOCK_DELAY_MS } from "./config.js";

const TOKEN_PREFIX = "mock-token-";
const UNITS = ["kg", "dona", "l"];
const ORDER_STATUSES = ["pending", "confirmed", "delivered", "cancelled"];

// ---------- Boshlang'ich ma'lumotlar ----------

// Parollar ochiq holda — bu faqat mock uchun, haqiqiy serverda hash saqlanadi
const users = [
  { id: 1, name: "Admin", email: "admin@shop.uz", password: "admin123", role: "admin" },
  { id: 2, name: "Ali Valiyev", email: "ali@mail.uz", password: "user123", role: "customer" }
];

const categories = [
  { id: 1, name: "Mevalar", image_url: "img/mevalar.png" },
  { id: 2, name: "Sabzavotlar", image_url: "img/sabzavotlar.png" },
  { id: 3, name: "Ichimliklar", image_url: "img/ichimliklar.png" },
  { id: 4, name: "Kalbasalar", image_url: "img/kalbasalar.png" },
  { id: 5, name: "Shirinliklar", image_url: "img/shirinliklar.png" },
  { id: 6, name: "Go'sht mahsulotlari", image_url: "img/gosht.png" }
];

const products = [
  { id: 1, category_id: 1, name: "Banan", description: "Ekvador banani, shirin va yetilgan.", price: 24900, unit: "kg", stock: 40, image_url: "img/banan.png", is_active: true },
  { id: 2, category_id: 1, name: "Olma", description: "Qizil olma, mahalliy bog'lardan.", price: 19900, unit: "kg", stock: 60, image_url: "img/olma.png", is_active: true },
  { id: 3, category_id: 1, name: "Apelsin", description: "Sersuv apelsin.", price: 22900, unit: "kg", stock: 35, image_url: "img/apelsin.png", is_active: true },
  { id: 4, category_id: 1, name: "Uzum", description: "Qora kishmish uzum.", price: 29900, unit: "kg", stock: 20, image_url: "img/uzum.png", is_active: true },
  { id: 5, category_id: 2, name: "Bodring", description: "Yangi uzilgan bodring.", price: 14900, unit: "kg", stock: 50, image_url: "img/bodring.png", is_active: true },
  { id: 6, category_id: 2, name: "Pomidor", description: "Qizil pomidor.", price: 16900, unit: "kg", stock: 45, image_url: "img/pomidor.png", is_active: true },
  { id: 7, category_id: 3, name: "Coca-Cola 1.5 l", description: "Gazlangan ichimlik.", price: 13000, unit: "dona", stock: 100, image_url: "img/cola.png", is_active: true },
  { id: 8, category_id: 3, name: "Mineral suv 1 l", description: "Gazsiz ichimlik suvi.", price: 4000, unit: "dona", stock: 120, image_url: "img/suv.png", is_active: true },
  { id: 9, category_id: 4, name: "Doktorskaya kalbasa", description: "Qaynatilgan kalbasa.", price: 89000, unit: "kg", stock: 15, image_url: "img/kalbasa.png", is_active: true },
  { id: 10, category_id: 5, name: "Shokolad", description: "Sutli shokolad, 90 g.", price: 15000, unit: "dona", stock: 70, image_url: "img/shokolad.png", is_active: true },
  { id: 11, category_id: 6, name: "Mol go'shti", description: "Yumshoq mol go'shti.", price: 98000, unit: "kg", stock: 25, image_url: "img/mol-goshti.png", is_active: true },
  { id: 12, category_id: 6, name: "Tovuq go'shti", description: "Butun tovuq.", price: 42000, unit: "kg", stock: 0, image_url: "img/tovuq.png", is_active: false }
];

const orders = [
  {
    id: 1,
    user: { id: 2, name: "Ali Valiyev" },
    status: "delivered",
    address: "Toshkent, Chilonzor 9-kvartal",
    phone: "+998901234567",
    note: "",
    total: 69700,
    created_at: "2026-12-01T10:30:00Z",
    items: [
      { product_id: 1, name: "Banan", quantity: 2, unit_price: 24900 },
      { product_id: 2, name: "Olma", quantity: 1, unit_price: 19900 }
    ]
  }
];

// ---------- Yordamchi funksiyalar ----------

// Server javobini taqlid qiladi: kechikish bilan { status, body } qaytaradi
function reply(status, body) {
  // structuredClone — nusxa beradi, sahifa mock ma'lumotini to'g'ridan-to'g'ri o'zgartira olmasin
  const copy = body === undefined ? null : structuredClone(body);
  return new Promise(function (resolve) {
    setTimeout(function () {
      resolve({ status: status, body: copy });
    }, MOCK_DELAY_MS);
  });
}

// 404 javobi
function notFound(message) {
  return reply(404, { error: message || "Bunday manzil topilmadi" });
}

// Ro'yxatdagi eng katta id + 1
function nextId(list) {
  let maxId = 0;
  for (const item of list) {
    if (item.id > maxId) maxId = item.id;
  }
  return maxId + 1;
}

// Maydon xatolari bo'lsa 400 javob, bo'lmasa null
function validationError(fields) {
  if (Object.keys(fields).length === 0) return null;
  return reply(400, { error: "Ma'lumotlar noto'g'ri to'ldirilgan", fields: fields });
}

// Token orqali foydalanuvchini topadi ("mock-token-2" → id 2)
function findUserByToken(token) {
  if (!token || !token.startsWith(TOKEN_PREFIX)) return null;
  const id = Number(token.slice(TOKEN_PREFIX.length));
  return users.find(function (user) { return user.id === id; }) || null;
}

// Parolsiz foydalanuvchi obyekti (javobda parol qaytmasligi kerak)
function publicUser(user) {
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}

// Kirish va rol tekshiruvi: muammo bo'lsa 401/403 javob, bo'lmasa null
function checkAccess(user, role) {
  if (!user) return reply(401, { error: "Avval tizimga kiring" });
  if (role && user.role !== role) return reply(403, { error: "Bu amal uchun ruxsatingiz yo'q" });
  return null;
}

// ---------- Auth ----------

// Ro'yxatdan o'tish maydonlarini tekshiradi
function validateRegister(body) {
  const fields = {};
  if (!body.name || body.name.trim().length < 2) fields.name = "Ism kamida 2 ta harf bo'lsin";
  if (!body.email || !body.email.includes("@")) fields.email = "Email noto'g'ri";
  if (!body.password || body.password.length < 6) fields.password = "Parol kamida 6 ta belgi bo'lsin";
  const taken = users.some(function (user) { return user.email === body.email; });
  if (taken) fields.email = "Bu email bilan ro'yxatdan o'tilgan";
  return fields;
}

// POST /api/auth/register
function registerUser(body) {
  const error = validationError(validateRegister(body));
  if (error) return error;
  const user = { id: nextId(users), name: body.name.trim(), email: body.email.trim(), password: body.password, role: "customer" };
  users.push(user);
  return reply(201, { token: TOKEN_PREFIX + user.id, user: publicUser(user) });
}

// POST /api/auth/login
function loginUser(body) {
  if (!body.email || !body.password) return reply(400, { error: "Email va parolni kiriting" });
  const user = users.find(function (item) {
    return item.email === body.email && item.password === body.password;
  });
  if (!user) return reply(401, { error: "Email yoki parol noto'g'ri" });
  return reply(200, { token: TOKEN_PREFIX + user.id, user: publicUser(user) });
}

// /api/auth/... yo'naltiruvchisi
function handleAuth(req) {
  if (req.method === "POST" && req.segment === "register") return registerUser(req.body || {});
  if (req.method === "POST" && req.segment === "login") return loginUser(req.body || {});
  if (req.method === "GET" && req.segment === "me") {
    const denied = checkAccess(req.user);
    if (denied) return denied;
    return reply(200, { user: publicUser(req.user) });
  }
  return notFound();
}

// ---------- Kategoriyalar ----------

// Kategoriya maydonlarini tekshiradi
function validateCategory(body) {
  const fields = {};
  if (!body.name || body.name.trim().length < 2) fields.name = "Nom kamida 2 ta harf bo'lsin";
  return fields;
}

// POST /api/categories
function createCategory(body) {
  const error = validationError(validateCategory(body));
  if (error) return error;
  const category = { id: nextId(categories), name: body.name.trim(), image_url: body.image_url || "" };
  categories.push(category);
  return reply(201, category);
}

// PUT /api/categories/:id
function updateCategory(category, body) {
  const error = validationError(validateCategory(body));
  if (error) return error;
  category.name = body.name.trim();
  category.image_url = body.image_url || "";
  return reply(200, category);
}

// DELETE /api/categories/:id — ichida mahsulot bo'lsa o'chirilmaydi
function deleteCategory(category) {
  const hasProducts = products.some(function (product) { return product.category_id === category.id; });
  if (hasProducts) return reply(400, { error: "Bu kategoriyada mahsulotlar bor. Avval ularni o'chiring" });
  categories.splice(categories.indexOf(category), 1);
  return reply(204);
}

// /api/categories yo'naltiruvchisi
function handleCategories(req) {
  if (req.method === "GET") return reply(200, categories);
  const denied = checkAccess(req.user, "admin");
  if (denied) return denied;
  if (req.method === "POST") return createCategory(req.body || {});
  const category = categories.find(function (item) { return item.id === req.id; });
  if (!category) return notFound("Kategoriya topilmadi");
  if (req.method === "PUT") return updateCategory(category, req.body || {});
  if (req.method === "DELETE") return deleteCategory(category);
  return notFound();
}

// ---------- Mahsulotlar ----------

// Mahsulot maydonlarini tekshiradi
function validateProduct(body) {
  const fields = {};
  const categoryExists = categories.some(function (item) { return item.id === Number(body.category_id); });
  if (!body.name || body.name.trim().length < 2) fields.name = "Nom kamida 2 ta harf bo'lsin";
  if (!categoryExists) fields.category_id = "Kategoriyani tanlang";
  if (!(Number(body.price) > 0)) fields.price = "Narx 0 dan katta bo'lsin";
  if (!(Number(body.stock) >= 0)) fields.stock = "Qoldiq manfiy bo'lmasin";
  if (!UNITS.includes(body.unit)) fields.unit = "O'lchov birligini tanlang";
  return fields;
}

// So'rov tanasidan mahsulot maydonlarini yig'adi (yaratish va tahrirlashda bir xil)
function buildProductFields(body) {
  return {
    category_id: Number(body.category_id),
    name: body.name.trim(),
    description: body.description || "",
    price: Number(body.price),
    unit: body.unit,
    stock: Number(body.stock),
    image_url: body.image_url || "",
    is_active: body.is_active !== false
  };
}

// GET /api/products — qidiruv va kategoriya bo'yicha filtr
// Oddiy xaridor faqat faol mahsulotlarni ko'radi, admin — hammasini
function listProducts(params, user) {
  const search = (params.get("search") || "").trim().toLowerCase();
  const categoryId = Number(params.get("category_id"));
  const isAdmin = user && user.role === "admin";
  const result = products.filter(function (product) {
    if (!isAdmin && !product.is_active) return false;
    if (categoryId && product.category_id !== categoryId) return false;
    return product.name.toLowerCase().includes(search);
  });
  return reply(200, result);
}

// POST /api/products
function createProduct(body) {
  const error = validationError(validateProduct(body));
  if (error) return error;
  const product = Object.assign({ id: nextId(products) }, buildProductFields(body));
  products.push(product);
  return reply(201, product);
}

// PUT /api/products/:id
function updateProduct(product, body) {
  const error = validationError(validateProduct(body));
  if (error) return error;
  Object.assign(product, buildProductFields(body));
  return reply(200, product);
}

// /api/products yo'naltiruvchisi
function handleProducts(req) {
  const product = products.find(function (item) { return item.id === req.id; });
  if (req.method === "GET" && req.id === null) return listProducts(req.params, req.user);
  if (req.method === "GET") return product ? reply(200, product) : notFound("Mahsulot topilmadi");
  const denied = checkAccess(req.user, "admin");
  if (denied) return denied;
  if (req.method === "POST") return createProduct(req.body || {});
  if (!product) return notFound("Mahsulot topilmadi");
  if (req.method === "PUT") return updateProduct(product, req.body || {});
  if (req.method === "DELETE") {
    products.splice(products.indexOf(product), 1);
    return reply(204);
  }
  return notFound();
}

// ---------- Buyurtmalar ----------

// Buyurtma maydonlari va savatdagi har bir mahsulotni tekshiradi
function validateOrder(body) {
  const fields = {};
  const phone = (body.phone || "").replace(/\s/g, ""); // bo'sh joylarni olib tashlaymiz
  if (!Array.isArray(body.items) || body.items.length === 0) fields.items = "Savat bo'sh";
  if (!body.address || body.address.trim().length < 5) fields.address = "Manzilni to'liq yozing";
  if (!/^\+998\d{9}$/.test(phone)) fields.phone = "Telefon +998XXXXXXXXX ko'rinishida bo'lsin";
  for (const item of body.items || []) {
    const product = products.find(function (p) { return p.id === item.product_id; });
    if (!product || !product.is_active) fields.items = "Savatdagi mahsulot sotuvda yo'q";
    else if (item.quantity < 1 || item.quantity > product.stock) fields.items = product.name + " yetarli emas (qoldiq: " + product.stock + ")";
  }
  return fields;
}

// Savat elementlaridan buyurtma qatorlarini yasaydi va qoldiqni kamaytiradi
function buildOrderItems(items) {
  return items.map(function (item) {
    const product = products.find(function (p) { return p.id === item.product_id; });
    product.stock -= item.quantity;
    return { product_id: product.id, name: product.name, quantity: item.quantity, unit_price: product.price };
  });
}

// POST /api/orders
function createOrder(body, user) {
  const error = validationError(validateOrder(body));
  if (error) return error;
  const items = buildOrderItems(body.items);
  const total = items.reduce(function (sum, item) { return sum + item.quantity * item.unit_price; }, 0);
  const order = {
    id: nextId(orders), user: { id: user.id, name: user.name }, status: "pending",
    address: body.address.trim(), phone: body.phone.replace(/\s/g, ""), note: body.note || "",
    total: total, created_at: new Date().toISOString(), items: items
  };
  orders.push(order);
  return reply(201, order);
}

// PATCH /api/orders/:id/status
function updateOrderStatus(id, body) {
  const order = orders.find(function (item) { return item.id === id; });
  if (!order) return notFound("Buyurtma topilmadi");
  if (!ORDER_STATUSES.includes(body.status)) return reply(400, { error: "Noto'g'ri holat" });
  order.status = body.status;
  return reply(200, order);
}

// /api/orders yo'naltiruvchisi
function handleOrders(req) {
  if (req.method === "GET") {
    const denied = checkAccess(req.user);
    if (denied) return denied;
    const isAdmin = req.user.role === "admin";
    return reply(200, orders.filter(function (order) { return isAdmin || order.user.id === req.user.id; }));
  }
  if (req.method === "POST") {
    return checkAccess(req.user, "customer") || createOrder(req.body || {}, req.user);
  }
  if (req.method === "PATCH" && req.action === "status") {
    return checkAccess(req.user, "admin") || updateOrderStatus(req.id, req.body || {});
  }
  return notFound();
}

// ---------- Kirish nuqtasi ----------

// Resurs nomi → uni boshqaruvchi funksiya
const HANDLERS = {
  auth: handleAuth,
  categories: handleCategories,
  products: handleProducts,
  orders: handleOrders
};

// api.js chaqiradigan yagona funksiya: manzilni bo'laklarga ajratib kerakli handlerga beradi
export function mockRequest(method, path, body, token) {
  const url = new URL(path, "http://mock.local"); // nisbiy manzilni o'qish uchun soxta domen
  const parts = url.pathname.split("/");          // "/api/products/5" → ["", "api", "products", "5"]
  const handler = HANDLERS[parts[2]];
  if (!handler) return notFound();
  return handler({
    method: method,
    segment: parts[3],
    id: parts[3] ? Number(parts[3]) : null,
    action: parts[4],
    body: body,
    params: url.searchParams,
    user: findUserByToken(token)
  });
}
