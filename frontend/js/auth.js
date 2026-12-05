// Kirish va ro'yxatdan o'tish, token/foydalanuvchini saqlash, chiqish,
// rolni aniqlash va sahifani himoyalash (protectPage).
import { login, register, getMe } from "./api.js";
import { USE_MOCK, STORAGE_KEYS } from "./config.js";
import { showError, saveFlash, readForm, showFieldErrors, showFormAlert, setButtonLoading } from "./ui.js";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; // "nimadir@domen.uz" ko'rinishi
const MIN_PASSWORD_LENGTH = 6;
const MIN_NAME_LENGTH = 2;

// Kirgandan keyin har bir rol qaysi sahifaga boradi
const HOME_PAGES = { admin: "admin.html", customer: "index.html" };

// ---------- Sessiya (token va foydalanuvchi) ----------

// Token va foydalanuvchini localStorage ga yozadi
export function saveSession(token, user) {
  localStorage.setItem(STORAGE_KEYS.token, token);
  localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
}

// Token va foydalanuvchini o'chiradi
export function clearSession() {
  localStorage.removeItem(STORAGE_KEYS.token);
  localStorage.removeItem(STORAGE_KEYS.user);
}

// Saqlangan foydalanuvchi { id, name, email, role } yoki null
export function getCurrentUser() {
  const saved = localStorage.getItem(STORAGE_KEYS.user);
  if (!saved || !localStorage.getItem(STORAGE_KEYS.token)) return null;
  try {
    return JSON.parse(saved);
  } catch (error) {
    return null;
  }
}

// Foydalanuvchi admin-mi
export function isAdmin() {
  const user = getCurrentUser();
  return user !== null && user.role === "admin";
}

// Chiqish: sessiyani o'chirib, kirish sahifasiga o'tadi
export function logout() {
  clearSession();
  saveFlash("Tizimdan chiqdingiz");
  window.location.href = "login.html";
}

// ---------- Yo'naltirish ----------

// Kirish sahifasiga o'tadi; keyin shu sahifaga qaytish uchun "next" ni qo'shadi
function redirectToLogin() {
  const currentPage = window.location.pathname.split("/").pop() || "index.html";
  window.location.href = "login.html?next=" + encodeURIComponent(currentPage);
}

// Kirgandan keyin qayerga borish: "next" (faqat o'z sahifamiz bo'lsa) yoki rol sahifasi
function getPageAfterLogin(user) {
  const next = new URLSearchParams(window.location.search).get("next");
  // Faqat "cart.html" kabi oddiy nomlarga ruxsat — begona saytga yo'naltirib bo'lmasin
  if (next && /^[a-z-]+\.html$/.test(next) && next !== "login.html") return next;
  return HOME_PAGES[user.role] || "index.html";
}

// API xatosini ko'rsatadi; 401 bo'lsa (token eskirgan) qaytadan kirishga yuboradi
export function handleApiError(error) {
  if (error.status === 401) {
    clearSession();
    saveFlash("Sessiya tugadi. Iltimos, qaytadan kiring", "error");
    redirectToLogin();
    return;
  }
  showError(error.message);
}

// ---------- Sahifa himoyasi ----------

// Sahifa boshida chaqiriladi. role berilsa (masalan "admin"), faqat shu rolga ruxsat.
// Token serverda tekshiriladi (getMe); muvaffaqiyatli bo'lsa foydalanuvchini qaytaradi,
// boshqa sahifaga yo'naltirilsa null. Server ishlamasa xato tashlanadi — sahifa uni o'zi ko'rsatadi.
export async function protectPage(role) {
  if (!getCurrentUser()) {
    saveFlash("Avval tizimga kiring", "error");
    redirectToLogin();
    return null;
  }
  try {
    const result = await getMe();
    localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(result.user)); // rol o'zgargan bo'lishi mumkin
    if (role && result.user.role !== role) {
      saveFlash("Bu sahifaga kirish uchun ruxsatingiz yo'q", "error");
      window.location.href = "index.html";
      return null;
    }
    return result.user;
  } catch (error) {
    if (error.status !== 401) throw error; // masalan, server bilan aloqa yo'q
    handleApiError(error);
    return null;
  }
}

// ---------- Validatsiya ----------

// Kirish formasi: xatolar obyekti (bo'sh bo'lsa — hammasi to'g'ri)
function validateLogin(values) {
  const fields = {};
  if (!EMAIL_PATTERN.test(values.email)) fields.email = "To'g'ri email kiriting, masalan: ali@mail.uz";
  if (!values.password) fields.password = "Parolni kiriting";
  return fields;
}

// Ro'yxatdan o'tish formasi
function validateRegister(values) {
  const fields = {};
  if (values.name.length < MIN_NAME_LENGTH) fields.name = "Ism kamida " + MIN_NAME_LENGTH + " ta harf bo'lsin";
  if (!EMAIL_PATTERN.test(values.email)) fields.email = "To'g'ri email kiriting, masalan: ali@mail.uz";
  if (values.password.length < MIN_PASSWORD_LENGTH) fields.password = "Parol kamida " + MIN_PASSWORD_LENGTH + " ta belgi bo'lsin";
  if (values.password_confirm !== values.password) fields.password_confirm = "Parollar bir xil emas";
  return fields;
}

// ---------- Formani yuborish ----------

// Login va register uchun umumiy: serverga yuboradi, tokenni saqlaydi, sahifaga o'tadi
async function submitAuthForm(form, apiCall, data) {
  const button = form.querySelector("button[type='submit']");
  setButtonLoading(button, true);
  try {
    const result = await apiCall(data);
    saveSession(result.token, result.user);
    saveFlash("Xush kelibsiz, " + result.user.name + "!");
    window.location.href = getPageAfterLogin(result.user);
  } catch (error) {
    showFieldErrors(form, error.fields || {}); // 400: maydon xatolari
    showFormAlert(form, error.message);        // 400/401/403: umumiy xabar
    setButtonLoading(button, false);
  }
}

// Validatsiya qiladi; xato bo'lsa ko'rsatib true qaytaradi
function hasErrors(form, fields) {
  showFormAlert(form, "");
  showFieldErrors(form, fields);
  return Object.keys(fields).length > 0;
}

// Kirish formasi yuborilganda
function handleLoginSubmit(event) {
  event.preventDefault(); // sahifa qayta yuklanmasin
  const form = event.target;
  const values = readForm(form);
  if (hasErrors(form, validateLogin(values))) return;
  submitAuthForm(form, login, { email: values.email, password: values.password });
}

// Ro'yxatdan o'tish formasi yuborilganda
function handleRegisterSubmit(event) {
  event.preventDefault();
  const form = event.target;
  const values = readForm(form);
  if (hasErrors(form, validateRegister(values))) return;
  submitAuthForm(form, register, { name: values.name, email: values.email, password: values.password });
}

// ---------- Sahifani ishga tushirish ----------

// Login/register sahifasi: kirgan foydalanuvchini qaytaradi, formaga hodisa ulaydi
function initAuthForm(form, submitHandler) {
  if (!form) return; // bu sahifada forma yo'q (auth.js boshqa sahifadan import qilingan)
  const user = getCurrentUser();
  if (user) {
    window.location.href = HOME_PAGES[user.role] || "index.html";
    return;
  }
  form.addEventListener("submit", submitHandler);
}

// Mock rejimida sinov akkauntlarini ko'rsatadi
function showMockHint() {
  const hint = document.getElementById("mock-hint");
  if (hint) hint.hidden = !USE_MOCK;
}

initAuthForm(document.getElementById("login-form"), handleLoginSubmit);
initAuthForm(document.getElementById("register-form"), handleRegisterSubmit);
showMockHint();
