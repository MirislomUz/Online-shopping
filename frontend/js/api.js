// Backend bilan aloqa: har bir endpoint uchun bitta funksiya.
// USE_MOCK = true bo'lsa so'rov serverga emas, mock-data.js ga ketadi.
import { API_URL, USE_MOCK, STORAGE_KEYS } from "./config.js";
import { mockRequest } from "./mock-data.js";

// Server qaytargan xato: status kodi (400, 401...), xabar va maydon xatolari
export class ApiError extends Error {
  constructor(status, message, fields) {
    super(message);
    this.status = status;
    this.fields = fields || {};
  }
}

// localStorage dan saqlangan tokenni oladi (bo'lmasa null)
function getToken() {
  return localStorage.getItem(STORAGE_KEYS.token);
}

// So'rov sarlavhalari: JSON turi va (bo'lsa) token
function buildHeaders() {
  const headers = { "Content-Type": "application/json" };
  const token = getToken();
  if (token) {
    headers.Authorization = "Bearer " + token;
  }
  return headers;
}

// Haqiqiy serverga fetch so'rovi; javobni { status, body } ko'rinishida qaytaradi
async function sendFetch(method, path, body) {
  const options = { method: method, headers: buildHeaders() };
  if (body) {
    options.body = JSON.stringify(body);
  }
  try {
    const response = await fetch(API_URL + path, options);
    const text = await response.text(); // 204 javobida body bo'sh keladi
    return { status: response.status, body: text ? JSON.parse(text) : null };
  } catch (error) {
    return { status: 0, body: { error: "Server bilan aloqa yo'q. Keyinroq urinib ko'ring." } };
  }
}

// Asosiy so'rov funksiyasi: mock yoki fetch tanlaydi, xato bo'lsa ApiError tashlaydi
async function request(method, path, body) {
  let response;
  if (USE_MOCK) {
    response = await mockRequest(method, path, body, getToken());
  } else {
    response = await sendFetch(method, path, body);
  }
  if (response.status >= 200 && response.status < 300) {
    return response.body;
  }
  const data = response.body || {};
  throw new ApiError(response.status, data.error || "Noma'lum xatolik yuz berdi", data.fields);
}

// Obyektdan "?search=olma&category_id=1" qatorini yasaydi (bo'sh qiymatlarni tashlab)
function buildQuery(params) {
  const query = new URLSearchParams();
  for (const key in params) {
    if (params[key] !== undefined && params[key] !== null && params[key] !== "") {
      query.append(key, params[key]);
    }
  }
  const text = query.toString();
  return text ? "?" + text : "";
}

// ---------- Auth ----------

// Ro'yxatdan o'tish: { name, email, password } → { token, user }
export function register(data) {
  return request("POST", "/api/auth/register", data);
}

// Kirish: { email, password } → { token, user }
export function login(data) {
  return request("POST", "/api/auth/login", data);
}

// Joriy foydalanuvchi ma'lumoti (token kerak) → { user }
export function getMe() {
  return request("GET", "/api/auth/me");
}

// ---------- Kategoriyalar ----------

// Barcha kategoriyalar ro'yxati
export function getCategories() {
  return request("GET", "/api/categories");
}

// Yangi kategoriya (admin)
export function createCategory(data) {
  return request("POST", "/api/categories", data);
}

// Kategoriyani tahrirlash (admin)
export function updateCategory(id, data) {
  return request("PUT", "/api/categories/" + id, data);
}

// Kategoriyani o'chirish (admin)
export function deleteCategory(id) {
  return request("DELETE", "/api/categories/" + id);
}

// ---------- Mahsulotlar ----------

// Mahsulotlar ro'yxati; filters = { search, category_id } (ixtiyoriy)
export function getProducts(filters) {
  return request("GET", "/api/products" + buildQuery(filters || {}));
}

// Bitta mahsulot
export function getProduct(id) {
  return request("GET", "/api/products/" + id);
}

// Yangi mahsulot (admin)
export function createProduct(data) {
  return request("POST", "/api/products", data);
}

// Mahsulotni tahrirlash (admin)
export function updateProduct(id, data) {
  return request("PUT", "/api/products/" + id, data);
}

// Mahsulotni o'chirish (admin)
export function deleteProduct(id) {
  return request("DELETE", "/api/products/" + id);
}

// ---------- Buyurtmalar ----------

// Buyurtma berish: { items, address, phone, note }
export function createOrder(data) {
  return request("POST", "/api/orders", data);
}

// Buyurtmalar: customer — o'ziniki, admin — hammasi
export function getOrders() {
  return request("GET", "/api/orders");
}

// Buyurtma holatini o'zgartirish (admin)
export function updateOrderStatus(id, status) {
  return request("PATCH", "/api/orders/" + id + "/status", { status: status });
}
