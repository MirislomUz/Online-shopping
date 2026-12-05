// Savat ma'lumotlari: localStorage da saqlash, qo'shish, miqdor, o'chirish, jami.
// Bu faylda faqat ma'lumot bilan ishlash bor; sahifa chizish boshqa fayllarda.
import { STORAGE_KEYS } from "./config.js";

// Savatni o'qiydi: [{ product_id, name, price, unit, image_url, stock, quantity }]
export function getCart() {
  const saved = localStorage.getItem(STORAGE_KEYS.cart);
  if (!saved) return [];
  try {
    return JSON.parse(saved);
  } catch (error) {
    return []; // buzilgan ma'lumot bo'lsa bo'sh savat
  }
}

// Savatni localStorage ga yozadi
function saveCart(cart) {
  localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
}

// Savatdagi jami dona soni (pastki menyudagi raqam uchun)
export function getCartCount() {
  let count = 0;
  for (const item of getCart()) {
    count += item.quantity;
  }
  return count;
}

// Mahsulotni 1 dona qo'shadi; omborda yetarli bo'lmasa false qaytaradi
export function addToCart(product) {
  const cart = getCart();
  const item = cart.find(function (entry) { return entry.product_id === product.id; });
  if (item) {
    if (item.quantity >= product.stock) return false;
    item.quantity += 1;
  } else {
    if (product.stock < 1) return false;
    cart.push({
      product_id: product.id, name: product.name, price: product.price,
      unit: product.unit, image_url: product.image_url, stock: product.stock, quantity: 1
    });
  }
  saveCart(cart);
  return true;
}

// Bitta mahsulot miqdorini o'rnatadi (1 dan kam va ombordagidan ko'p bo'lmaydi)
export function setQuantity(productId, quantity) {
  const cart = getCart();
  const item = cart.find(function (entry) { return entry.product_id === productId; });
  if (!item) return;
  item.quantity = Math.min(Math.max(quantity, 1), item.stock);
  saveCart(cart);
}

// Mahsulotni savatdan butunlay olib tashlaydi
export function removeFromCart(productId) {
  const cart = getCart().filter(function (entry) { return entry.product_id !== productId; });
  saveCart(cart);
}

// Savatni tozalaydi (buyurtma berilgandan keyin ham ishlatiladi)
export function clearCart() {
  localStorage.removeItem(STORAGE_KEYS.cart);
}

// Jami summa: har bir mahsulot narxi × miqdori
export function getCartTotal() {
  let total = 0;
  for (const item of getCart()) {
    total += item.price * item.quantity;
  }
  return total;
}

// Savatni serverdagi yangi narx va qoldiq bilan yangilaydi.
// Sotuvda qolmagan mahsulotlar olib tashlanadi; ularning nomlari qaytariladi.
export function syncCartWithProducts(products) {
  const removedNames = [];
  const updatedCart = [];
  for (const item of getCart()) {
    const product = products.find(function (p) { return p.id === item.product_id; });
    if (!product || !product.is_active || product.stock < 1) {
      removedNames.push(item.name);
      continue;
    }
    Object.assign(item, { name: product.name, price: product.price, unit: product.unit, image_url: product.image_url, stock: product.stock });
    item.quantity = Math.min(item.quantity, product.stock);
    updatedCart.push(item);
  }
  saveCart(updatedCart);
  return removedNames;
}
