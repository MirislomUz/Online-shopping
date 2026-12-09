// Savat sahifasi (cart.html): ro'yxat, miqdorni o'zgartirish, o'chirish, jami summa.
// Ma'lumot bilan ishlash cart.js da, bu yerda faqat sahifani chizish va tugmalar.
import { getCart, setQuantity, removeFromCart, clearCart, getCartCount, getCartTotal, syncCartWithProducts } from "./cart.js";
import { getProducts } from "./api.js";
import { isAdmin } from "./auth.js";
import { makeElement, createImage, formatNumber, formatPrice, showEmpty, showError, showSuccess } from "./ui.js";
import { createIcon, updateCartBadge } from "./layout.js";

const cartItems = document.getElementById("cart-items");
const cartSummary = document.getElementById("cart-summary");
const clearButton = document.getElementById("cart-clear");

// ---------- Bitta qator ----------

// Kichik tugma: data-action va data-id orqali qaysi amal ekanini bilamiz
function createActionButton(className, action, item, label) {
  const button = makeElement("button", className);
  button.type = "button";
  button.dataset.action = action;
  button.dataset.id = item.product_id;
  button.setAttribute("aria-label", item.name + " — " + label);
  return button;
}

// Miqdor tanlagich: [ − ] 2 [ + ]
function createStepper(item) {
  const stepper = makeElement("div", "stepper");
  const minus = createActionButton("stepper__button", "decrease", item, "kamaytirish");
  const plus = createActionButton("stepper__button", "increase", item, "ko'paytirish");
  minus.textContent = "−";
  plus.textContent = "+";
  minus.disabled = item.quantity <= 1;          // 1 dan kam bo'lmaydi (o'chirish uchun savatcha tugmasi bor)
  plus.disabled = item.quantity >= item.stock;  // ombordagidan ko'p bo'lmaydi
  const value = makeElement("span", "stepper__value", item.quantity);
  value.setAttribute("aria-label", "Miqdor: " + item.quantity);
  stepper.append(minus, value, plus);
  return stepper;
}

// Savatdagi bitta mahsulot qatori
function createCartItem(item) {
  const row = makeElement("li", "cart-item");
  const imageWrap = makeElement("div", "cart-item__image-wrap");
  imageWrap.append(createImage(item.image_url, item.name, "cart-item__image"));
  const info = makeElement("div", "cart-item__info");
  info.append(makeElement("h2", "cart-item__name", item.name));
  info.append(makeElement("p", "cart-item__price", formatPrice(item.price, item.unit)));
  const removeButton = createActionButton("icon-button cart-item__remove", "remove", item, "savatdan o'chirish");
  removeButton.append(createIcon("trash"));
  const bottom = makeElement("div", "cart-item__bottom");
  bottom.append(createStepper(item), makeElement("p", "cart-item__subtotal", formatPrice(item.price * item.quantity)));
  row.append(imageWrap, info, removeButton, bottom);
  return row;
}

// ---------- Butun sahifa ----------

// Savat bo'sh bo'lganda: matn va "Xarid qilish" havolasi
function renderEmptyCart() {
  showEmpty(cartItems, "Savatingiz hozircha bo'sh");
  const shopLink = makeElement("a", "button", "Xarid qilish");
  shopLink.href = "index.html";
  cartItems.querySelector(".state").append(shopLink);
}

// O'ng tomondagi hisob: dona soni va jami summa
function renderSummary() {
  document.getElementById("summary-count").textContent = getCartCount() + " dona";
  document.getElementById("summary-total").textContent = formatPrice(getCartTotal());
  // Admin buyurtma bera olmaydi (server 403 qaytaradi), shuning uchun tugma o'rniga izoh
  const admin = isAdmin();
  document.getElementById("checkout-link").hidden = admin;
  document.getElementById("admin-cart-note").hidden = !admin;
}

// Savatni qaytadan chizadi (har bir o'zgarishdan keyin chaqiriladi)
function renderCart() {
  const cart = getCart();
  updateCartBadge(getCartCount());
  clearButton.hidden = cart.length === 0;
  cartSummary.hidden = cart.length === 0;
  if (cart.length === 0) {
    renderEmptyCart();
    return;
  }
  const list = makeElement("ul", "cart-list");
  list.append(...cart.map(createCartItem));
  cartItems.replaceChildren(list);
  renderSummary();
}

// ---------- Hodisalar ----------

// Qayta chizilgandan keyin fokusni o'sha tugmaga qaytaradi (klaviatura bilan ishlash uchun)
function restoreFocus(action, id) {
  const button = cartItems.querySelector("[data-action='" + action + "'][data-id='" + id + "']");
  if (button && !button.disabled) button.focus();
}

// Ro'yxatdagi istalgan tugma bosilganda (bitta umumiy tinglovchi)
function handleCartClick(event) {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const id = Number(button.dataset.id);
  const item = getCart().find(function (entry) { return entry.product_id === id; });
  if (!item) return;
  if (button.dataset.action === "increase") setQuantity(id, item.quantity + 1);
  if (button.dataset.action === "decrease") setQuantity(id, item.quantity - 1);
  if (button.dataset.action === "remove") {
    removeFromCart(id);
    showSuccess(item.name + " savatdan olib tashlandi");
  }
  renderCart();
  restoreFocus(button.dataset.action, id);
}

// "Tozalash" bosilganda: tasdiqlatib, savatni bo'shatadi
function handleClearClick() {
  if (!window.confirm("Savatdagi barcha mahsulotlar o'chirilsinmi?")) return;
  clearCart();
  renderCart();
  showSuccess("Savat tozalandi");
}

// Narx va qoldiqlarni serverdan yangilaydi (savat eski ma'lumot bilan qolmasin)
async function refreshCartFromServer() {
  if (getCart().length === 0) return;
  try {
    const products = await getProducts();
    const removedNames = syncCartWithProducts(products);
    if (removedNames.length > 0) showError("Sotuvda qolmagani uchun olib tashlandi: " + removedNames.join(", "));
    renderCart();
  } catch (error) {
    showError("Narxlarni yangilab bo'lmadi: " + error.message);
  }
}

cartItems.addEventListener("click", handleCartClick);
clearButton.addEventListener("click", handleClearClick);
renderCart();
refreshCartFromServer();
