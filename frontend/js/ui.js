// Umumiy UI yordamchilari: element yaratish, narx formatlash, toast xabarlar,
// "yuklanmoqda", "bo'sh" va "xato" holatlari.
import { TOAST_DURATION_MS, STORAGE_KEYS } from "./config.js";

// ---------- Element yaratish ----------

// Yangi HTML element: teg, klass va matn (matn textContent orqali — XSS dan himoya)
export function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined && text !== null) element.textContent = text;
  return element;
}

// Rasm yuklanmasa (yo'q yoki buzilgan) ko'rsatiladigan zaxira rasm
const PLACEHOLDER_IMAGE = "img/placeholder.svg";

// <img> yaratadi; rasm ochilmasa avtomatik zaxira rasmga almashadi
export function createImage(src, alt, className) {
  const image = makeElement("img", className);
  image.alt = alt;
  image.loading = "lazy"; // ekranga yaqinlashganda yuklanadi
  image.addEventListener("error", function () {
    if (!image.src.endsWith(PLACEHOLDER_IMAGE)) image.src = PLACEHOLDER_IMAGE;
  });
  image.src = src || PLACEHOLDER_IMAGE;
  return image;
}

// ---------- Narx ----------

// 24900 → "24 900" (minglar bo'sh joy bilan ajratiladi)
export function formatNumber(number) {
  return new Intl.NumberFormat("uz-UZ").format(number);
}

// "kg" → "so'm /kg"; birlik bo'lmasa shunchaki "so'm"
export function formatUnit(unit) {
  return unit ? "so'm /" + unit : "so'm";
}

// 24900, "kg" → "24 900 so'm /kg" (narx doim shu funksiya orqali chiqadi)
export function formatPrice(price, unit) {
  return formatNumber(price) + " " + formatUnit(unit);
}

// ---------- Sana va buyurtma holati ----------

// Server holat kodi → o'zbekcha nom
export const ORDER_STATUS_LABELS = {
  pending: "Kutilmoqda",
  confirmed: "Tasdiqlangan",
  delivered: "Yetkazilgan",
  cancelled: "Bekor qilingan"
};

// "2026-12-05T10:00:00Z" → "05.12.2026, 15:00" (foydalanuvchi vaqt zonasida)
export function formatDate(isoText) {
  const date = new Date(isoText);
  const options = { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" };
  return date.toLocaleString("ru-RU", options); // ru-RU: kun.oy.yil ko'rinishi
}

// Buyurtma qatori: "Banan × 2 .... 49 800 so'm" (buyurtma formasi, tarix, admin)
export function createLineRow(name, quantity, price) {
  const row = makeElement("li", "line-list__row");
  row.append(makeElement("span", "", name + " × " + quantity));
  row.append(makeElement("span", "line-list__price", formatPrice(price * quantity)));
  return row;
}

// Rangli holat belgisi ("Kutilmoqda", "Yetkazilgan"...)
export function createStatusBadge(status) {
  return makeElement("span", "status status--" + status, ORDER_STATUS_LABELS[status] || status);
}

// ---------- Toast xabarlar ----------

// Toastlar turadigan blokni bir marta yaratadi va qaytaradi
function getToastStack() {
  let stack = document.querySelector(".toast-stack");
  if (!stack) {
    stack = makeElement("div", "toast-stack");
    stack.setAttribute("role", "status");
    stack.setAttribute("aria-live", "polite"); // ekran o'quvchi xabarni o'qib beradi
    document.body.append(stack);
  }
  return stack;
}

// Ekran pastida qisqa xabar ko'rsatadi; type: "success" yoki "error"
export function showToast(message, type) {
  const toast = makeElement("div", "toast toast--" + (type || "success"), message);
  getToastStack().append(toast);
  setTimeout(function () {
    toast.remove();
  }, TOAST_DURATION_MS);
}

// Muvaffaqiyat xabari (yashil)
export function showSuccess(message) {
  showToast(message, "success");
}

// Xato xabari (qizil)
export function showError(message) {
  showToast(message, "error");
}

// Boshqa sahifaga o'tishdan oldin xabarni saqlaydi (masalan, "Xush kelibsiz!")
export function saveFlash(message, type) {
  sessionStorage.setItem(STORAGE_KEYS.flash, JSON.stringify({ message: message, type: type || "success" }));
}

// Saqlangan xabar bo'lsa, uni toast qilib ko'rsatadi va o'chiradi
export function showSavedFlash() {
  const saved = sessionStorage.getItem(STORAGE_KEYS.flash);
  if (!saved) return;
  sessionStorage.removeItem(STORAGE_KEYS.flash);
  const flash = JSON.parse(saved);
  showToast(flash.message, flash.type);
}

// ---------- Formalar ----------

// Forma maydonlarini obyekt qilib oladi: { email: "...", password: "..." }
export function readForm(form) {
  const values = {};
  for (const [name, value] of new FormData(form)) {
    values[name] = typeof value === "string" ? value.trim() : value;
  }
  return values;
}

// Bitta maydon ostidagi xato matni (message bo'sh bo'lsa xato olib tashlanadi)
export function setFieldError(input, message) {
  const errorElement = document.getElementById(input.id + "-error");
  input.classList.toggle("form__input--invalid", Boolean(message));
  input.setAttribute("aria-invalid", message ? "true" : "false");
  if (errorElement) errorElement.textContent = message || "";
}

// Barcha maydon xatolarini ko'rsatadi; fields = { email: "Email noto'g'ri", ... }
export function showFieldErrors(form, fields) {
  for (const input of form.querySelectorAll(".form__input")) {
    setFieldError(input, fields[input.name]);
  }
  const firstInvalid = form.querySelector(".form__input--invalid");
  if (firstInvalid) firstInvalid.focus(); // foydalanuvchi darhol xatoli maydonga tushadi
}

// Forma tepasidagi umumiy xato (masalan, "Email yoki parol noto'g'ri")
export function showFormAlert(form, message) {
  const alert = form.querySelector(".form__alert");
  if (!alert) return;
  alert.textContent = message || "";
  alert.hidden = !message;
}

// Yuborish tugmasi: kutish paytida o'chiriladi va "Kutilmoqda..." yoziladi
export function setButtonLoading(button, isLoading) {
  if (isLoading) {
    button.dataset.text = button.textContent;
    button.textContent = "Kutilmoqda...";
  } else if (button.dataset.text) {
    button.textContent = button.dataset.text;
  }
  button.disabled = isLoading;
}

// ---------- Sahifa holatlari ----------

// Holat bloki: modifier — "loading", "empty" yoki "error"
function createStateBlock(modifier, text) {
  const block = makeElement("div", "state state--" + modifier);
  if (modifier === "loading") {
    block.append(makeElement("span", "spinner"));
  }
  block.append(makeElement("p", "state__text", text));
  return block;
}

// Konteyner ichini "Yuklanmoqda..." bilan almashtiradi
export function showLoading(container, text) {
  container.replaceChildren(createStateBlock("loading", text || "Yuklanmoqda..."));
}

// Konteyner ichini bo'sh holat matni bilan almashtiradi
export function showEmpty(container, text) {
  container.replaceChildren(createStateBlock("empty", text || "Hech narsa topilmadi"));
}

// Sahifani qayta yuklaydi ("Qayta urinish" tugmasi uchun)
export function reloadPage() {
  window.location.reload();
}

// Konteyner ichini xato matni bilan almashtiradi; onRetry berilsa "Qayta urinish" tugmasi chiqadi
export function showErrorState(container, text, onRetry) {
  const block = createStateBlock("error", text || "Ma'lumotni yuklab bo'lmadi");
  if (onRetry) {
    const retryButton = makeElement("button", "button button--secondary", "Qayta urinish");
    retryButton.type = "button";
    retryButton.addEventListener("click", onRetry);
    block.append(retryButton);
  }
  container.replaceChildren(block);
}
