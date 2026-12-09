// Admin panel (admin.html) kirish nuqtasi: rolni tekshiradi va bo'limlar (tab) orasida almashtiradi.
// Har bir bo'lim o'z faylida: admin-products.js, admin-categories.js, admin-orders.js.
import { protectPage } from "./auth.js";
import { showLoading, showErrorState, reloadPage } from "./ui.js";
import { initDialogCloseButtons } from "./admin-form.js";
import { initAdminProducts, loadAdminProducts } from "./admin-products.js";
import { initAdminCategories, loadAdminCategories } from "./admin-categories.js";
import { initAdminOrders, loadAdminOrders } from "./admin-orders.js";

// Tab nomi → shu bo'lim ma'lumotini yuklovchi funksiya
const TAB_LOADERS = {
  products: loadAdminProducts,
  categories: loadAdminCategories,
  orders: loadAdminOrders
};

const adminStatus = document.getElementById("admin-status");
const adminPanel = document.getElementById("admin-panel");

// Tanlangan bo'limni ko'rsatadi va uning ma'lumotini yangidan yuklaydi
function showTab(tabName) {
  for (const button of document.querySelectorAll(".tabs__button")) {
    button.setAttribute("aria-pressed", String(button.dataset.tab === tabName));
  }
  for (const panel of document.querySelectorAll(".admin-section")) {
    panel.hidden = panel.id !== "section-" + tabName;
  }
  TAB_LOADERS[tabName]();
}

// Tab tugmalariga hodisa ulaydi
function initTabs() {
  for (const button of document.querySelectorAll(".tabs__button")) {
    button.addEventListener("click", function () {
      showTab(button.dataset.tab);
    });
  }
}

// Sahifani ishga tushiradi: faqat admin ekani tasdiqlangandan keyin panel ko'rinadi
async function initAdminPage() {
  showLoading(adminStatus, "Ruxsat tekshirilmoqda...");
  let user;
  try {
    user = await protectPage("admin");
  } catch (error) {
    showErrorState(adminStatus, error.message, reloadPage); // server ishlamayapti
    return;
  }
  if (!user) return; // ruxsat yo'q — protectPage boshqa sahifaga yo'naltirdi
  adminStatus.hidden = true;
  adminPanel.hidden = false;
  initDialogCloseButtons();
  initAdminProducts();
  initAdminCategories();
  initAdminOrders();
  initTabs();
  showTab("products");
}

initAdminPage();
