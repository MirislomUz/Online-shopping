// Bosh sahifa: qidiruv, kategoriya filtri va mahsulotlar ro'yxati.
// Kartochkaning o'zi (yurak, "+" tugma) product-card.js da.
import { getCategories, getProducts } from "./api.js";
import { makeElement, createImage, showLoading, showEmpty, showErrorState, showError } from "./ui.js";
import { createIcon } from "./layout.js";
import { createProductCard } from "./product-card.js";

// Qidiruvda harf yozib bo'lgach shuncha kutib so'rov yuboramiz (har harfga so'rov ketmasin)
const SEARCH_DELAY_MS = 300;

const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("search-input");
const categoryList = document.getElementById("category-list");
const productGrid = document.getElementById("product-grid");

// Sahifa holati: tanlangan kategoriya va qidiruv matni
const state = {
  categories: [],
  activeCategoryId: null, // null — "Hammasi"
  searchText: ""
};

let searchTimer = null;
let lastRequestId = 0;

// ---------- Kategoriyalar ----------

// Bitta kategoriya tugmasi: doira ichida rasm (yoki ikonka) va ostida nom
function createCategoryButton(name, picture, categoryId) {
  const button = makeElement("button", "category");
  button.type = "button";
  const isActive = state.activeCategoryId === categoryId;
  button.classList.toggle("category--active", isActive);
  button.setAttribute("aria-pressed", String(isActive));
  const circle = makeElement("span", "category__circle");
  circle.append(picture);
  button.append(circle, makeElement("span", "category__name", name));
  button.addEventListener("click", function () {
    selectCategory(categoryId);
  });
  return button;
}

// Karuselni chizadi: birinchi "Hammasi", keyin serverdagi kategoriyalar
function renderCategories() {
  const buttons = [createCategoryButton("Hammasi", createIcon("grid"), null)];
  for (const category of state.categories) {
    const image = createImage(category.image_url, category.name, "category__image");
    buttons.push(createCategoryButton(category.name, image, category.id));
  }
  categoryList.replaceChildren(...buttons);
}

// Kategoriya tanlanganda: aktivini almashtiradi va mahsulotlarni qayta yuklaydi
function selectCategory(categoryId) {
  state.activeCategoryId = categoryId;
  renderCategories();
  loadProducts();
}

// Kategoriyalarni serverdan oladi
async function loadCategories() {
  try {
    state.categories = await getCategories();
  } catch (error) {
    showError("Kategoriyalarni yuklab bo'lmadi: " + error.message);
  }
  renderCategories();
}

// ---------- Mahsulotlar ----------

// Mahsulotlar ro'yxatini grid ga chizadi (bo'sh bo'lsa bo'sh holat)
function renderProducts(products) {
  if (products.length === 0) {
    const text = state.searchText
      ? "\"" + state.searchText + "\" bo'yicha hech narsa topilmadi"
      : "Bu kategoriyada hozircha mahsulot yo'q";
    showEmpty(productGrid, text);
    return;
  }
  // map ga createProductCard ni to'g'ridan-to'g'ri bermaymiz: map 2-argument sifatida indeksni yuboradi
  productGrid.replaceChildren(...products.map(function (product) {
    return createProductCard(product);
  }));
}

// Mahsulotlarni joriy filtr bilan serverdan oladi
async function loadProducts() {
  // Eski so'rov javobi kech kelsa, yangi natijani bosib ketmasligi uchun raqam beramiz
  lastRequestId += 1;
  const requestId = lastRequestId;
  showLoading(productGrid);
  try {
    const products = await getProducts({ search: state.searchText, category_id: state.activeCategoryId });
    if (requestId === lastRequestId) renderProducts(products);
  } catch (error) {
    if (requestId === lastRequestId) showErrorState(productGrid, error.message, loadProducts);
  }
}

// ---------- Qidiruv ----------

// Qidiruv maydoniga yozilganda: biroz kutib, keyin qidiradi
function handleSearchInput() {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(function () {
    state.searchText = searchInput.value.trim();
    loadProducts();
  }, SEARCH_DELAY_MS);
}

// Enter bosilganda sahifa qayta yuklanmasin, darhol qidirsin
function handleSearchSubmit(event) {
  event.preventDefault();
  clearTimeout(searchTimer);
  state.searchText = searchInput.value.trim();
  loadProducts();
}

searchInput.addEventListener("input", handleSearchInput);
searchForm.addEventListener("submit", handleSearchSubmit);
loadCategories();
loadProducts();
