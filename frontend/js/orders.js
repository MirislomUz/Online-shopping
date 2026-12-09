// Buyurtmalar sahifasi (orders.html): savatdan buyurtma berish va buyurtmalar tarixi.
// Faqat "customer" roli kira oladi (admin buyurtmalarni admin panelda ko'radi).
import { createOrder, getOrders } from "./api.js";
import { protectPage, handleApiError } from "./auth.js";
import { getCart, getCartTotal, clearCart } from "./cart.js";
import {
  makeElement, formatPrice, formatDate, createStatusBadge, createLineRow, readForm, showFieldErrors, showFormAlert,
  setButtonLoading, showLoading, showEmpty, showErrorState, showSuccess, reloadPage
} from "./ui.js";
import { updateCartBadge } from "./layout.js";

const PHONE_PATTERN = /^\+998\d{9}$/; // +998 va 9 ta raqam
const MIN_ADDRESS_LENGTH = 5;

const checkoutSection = document.getElementById("checkout");
const checkoutItems = document.getElementById("checkout-items");
const checkoutForm = document.getElementById("checkout-form");
const ordersList = document.getElementById("orders-list");

// ---------- Buyurtma berish ----------

// Forma tepasidagi qisqa ro'yxat va jami summa
function renderCheckoutItems(cart) {
  const list = makeElement("ul", "line-list");
  for (const item of cart) {
    list.append(createLineRow(item.name, item.quantity, item.price));
  }
  checkoutItems.replaceChildren(list);
  document.getElementById("checkout-total").textContent = formatPrice(getCartTotal());
}

// Savat bo'sh bo'lsa forma yashiriladi, bo'lmasa to'ldiriladi
function renderCheckout() {
  const cart = getCart();
  checkoutSection.hidden = cart.length === 0;
  if (cart.length > 0) renderCheckoutItems(cart);
}

// Telefondagi bo'sh joy va chiziqlarni olib tashlaydi: "+998 90 123-45-67" → "+998901234567"
function normalizePhone(phone) {
  return phone.replace(/[\s-]/g, "");
}

// Forma maydonlarini tekshiradi
function validateCheckout(values) {
  const fields = {};
  if (!PHONE_PATTERN.test(normalizePhone(values.phone))) fields.phone = "Telefonni +998 90 123 45 67 ko'rinishida yozing";
  if (values.address.length < MIN_ADDRESS_LENGTH) fields.address = "Manzilni to'liq yozing (shahar, ko'cha, uy)";
  return fields;
}

// Savatdan serverga yuboriladigan ma'lumot
function buildOrderData(values) {
  const items = getCart().map(function (item) {
    return { product_id: item.product_id, quantity: item.quantity };
  });
  return { items: items, address: values.address, phone: normalizePhone(values.phone), note: values.note };
}

// Buyurtma muvaffaqiyatli qabul qilinganda
function handleOrderCreated(order) {
  clearCart();
  updateCartBadge(0);
  checkoutForm.reset();
  renderCheckout();
  showSuccess("Buyurtma №" + order.id + " qabul qilindi");
  loadOrders();
}

// Server xatosi: maydon xatolari, savat xatosi yoki umumiy xabar
function handleOrderError(error) {
  if (error.status === 401) {
    handleApiError(error);
    return;
  }
  const fields = error.fields || {};
  showFieldErrors(checkoutForm, fields);
  showFormAlert(checkoutForm, fields.items || error.message); // "items" uchun input yo'q, tepada ko'rsatamiz
}

// Forma yuborilganda
async function handleCheckoutSubmit(event) {
  event.preventDefault();
  const values = readForm(checkoutForm);
  const fields = validateCheckout(values);
  showFormAlert(checkoutForm, "");
  showFieldErrors(checkoutForm, fields);
  if (Object.keys(fields).length > 0) return;
  const button = checkoutForm.querySelector("button[type='submit']");
  setButtonLoading(button, true);
  try {
    handleOrderCreated(await createOrder(buildOrderData(values)));
  } catch (error) {
    handleOrderError(error);
  }
  setButtonLoading(button, false);
}

// ---------- Buyurtmalar tarixi ----------

// Bitta buyurtma kartochkasi
function createOrderCard(order) {
  const card = makeElement("article", "card order");
  const head = makeElement("div", "order__head");
  const title = makeElement("div");
  title.append(makeElement("h3", "order__title", "Buyurtma №" + order.id));
  title.append(makeElement("p", "order__date", formatDate(order.created_at)));
  head.append(title, createStatusBadge(order.status));
  const items = makeElement("ul", "line-list");
  for (const item of order.items) {
    items.append(createLineRow(item.name, item.quantity, item.unit_price));
  }
  const foot = makeElement("div", "order__foot");
  foot.append(makeElement("p", "order__address", order.address), makeElement("p", "order__total", formatPrice(order.total)));
  card.append(head, items, foot);
  return card;
}

// Buyurtmalarni yuklaydi (yangilari tepada)
async function loadOrders() {
  showLoading(ordersList);
  try {
    const orders = await getOrders();
    if (orders.length === 0) {
      showEmpty(ordersList, "Siz hali buyurtma bermagansiz");
      return;
    }
    orders.sort(function (a, b) { return new Date(b.created_at) - new Date(a.created_at); });
    ordersList.replaceChildren(...orders.map(createOrderCard));
  } catch (error) {
    if (error.status === 401) handleApiError(error);
    else showErrorState(ordersList, error.message, loadOrders);
  }
}

// Sahifani ishga tushiradi: avval kirganini tekshiradi
async function initOrdersPage() {
  showLoading(ordersList, "Tekshirilmoqda...");
  let user;
  try {
    user = await protectPage("customer");
  } catch (error) {
    showErrorState(ordersList, error.message, reloadPage); // server ishlamayapti
    return;
  }
  if (!user) return;
  renderCheckout();
  checkoutForm.addEventListener("submit", handleCheckoutSubmit);
  loadOrders();
}

initOrdersPage();
