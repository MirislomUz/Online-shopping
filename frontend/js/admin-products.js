// Admin: mahsulotlar CRUD — ro'yxat, qo'shish, tahrirlash, o'chirish.
import { getProducts, getCategories, createProduct, updateProduct, deleteProduct } from "./api.js";
import { handleApiError } from "./auth.js";
import { makeElement, createImage, formatPrice, readForm, showLoading, showEmpty, showErrorState } from "./ui.js";
import { createIcon } from "./layout.js";
import { openFormDialog, saveFormDialog, confirmAndDelete, createRowButton } from "./admin-form.js";

const UNITS = ["kg", "dona", "l"];
const MIN_NAME_LENGTH = 2;

const productList = document.getElementById("admin-products");
const productDialog = document.getElementById("product-dialog");
const productForm = document.getElementById("product-form");

let categories = [];  // select va kategoriya nomlari uchun
let editingId = null; // null — yangi mahsulot, raqam — tahrirlanayotgan mahsulot id si

// ---------- Ro'yxat ----------

// Kategoriya id → nom
function getCategoryName(categoryId) {
  const category = categories.find(function (item) { return item.id === categoryId; });
  return category ? category.name : "Kategoriyasiz";
}

// Formadagi "Kategoriya" tanlovini to'ldiradi
function fillCategoryOptions() {
  const select = productForm.elements.category_id;
  const placeholder = makeElement("option", "", "Tanlang");
  placeholder.value = "";
  const options = categories.map(function (category) {
    const option = makeElement("option", "", category.name);
    option.value = category.id;
    return option;
  });
  select.replaceChildren(placeholder, ...options);
}

// Bitta mahsulot qatori: rasm, nom, kategoriya, narx, qoldiq, holat, tugmalar
function createProductRow(product) {
  const row = makeElement("li", "admin-row");
  const imageWrap = makeElement("div", "admin-row__image");
  imageWrap.append(createImage(product.image_url, product.name, ""));
  const info = makeElement("div", "admin-row__info");
  info.append(makeElement("h3", "admin-row__title", product.name));
  info.append(makeElement("p", "admin-row__meta", getCategoryName(product.category_id)));
  info.append(makeElement("p", "admin-row__meta", formatPrice(product.price, product.unit) + " · Qoldiq: " + product.stock));
  const tag = makeElement("span", product.is_active ? "tag tag--active" : "tag", product.is_active ? "Sotuvda" : "Yashirin");
  const actions = makeElement("div", "admin-row__actions");
  actions.append(
    createRowButton(createIcon("pencil"), product.name + " — tahrirlash", function () { openEditForm(product); }),
    createRowButton(createIcon("trash"), product.name + " — o'chirish", function () { handleDelete(product); })
  );
  row.append(imageWrap, info, tag, actions);
  return row;
}

// Ro'yxatni chizadi
function renderProducts(products) {
  if (products.length === 0) {
    showEmpty(productList, "Hali mahsulot yo'q. \"Yangi mahsulot\" tugmasini bosing.");
    return;
  }
  const list = makeElement("ul", "admin-list");
  list.append(...products.map(createProductRow));
  productList.replaceChildren(list);
}

// Mahsulotlar va kategoriyalarni birga yuklaydi (Promise.all — ikkalasi bir vaqtda)
export async function loadAdminProducts() {
  showLoading(productList);
  try {
    const results = await Promise.all([getProducts(), getCategories()]);
    categories = results[1];
    fillCategoryOptions();
    renderProducts(results[0]);
  } catch (error) {
    if (error.status === 401) handleApiError(error);
    else showErrorState(productList, error.message, loadAdminProducts);
  }
}

// ---------- Forma ----------

// "Yangi mahsulot" oynasi (standart qiymatlar bilan)
function openCreateForm() {
  editingId = null;
  openFormDialog(productDialog, "Yangi mahsulot", { unit: "kg", stock: 0, is_active: true });
}

// "Tahrirlash" oynasi (mahsulot ma'lumotlari bilan)
function openEditForm(product) {
  editingId = product.id;
  openFormDialog(productDialog, "Mahsulotni tahrirlash", product);
}

// Formadan serverga yuboriladigan obyekt (raqamlar Number ga o'giriladi)
function readProductForm() {
  const values = readForm(productForm);
  return {
    name: values.name,
    category_id: Number(values.category_id),
    description: values.description,
    price: Number(values.price),
    unit: values.unit,
    stock: Number(values.stock),
    image_url: values.image_url,
    is_active: productForm.elements.is_active.checked // belgilanmagan checkbox FormData ga tushmaydi
  };
}

// Mahsulot maydonlarini tekshiradi
function validateProduct(data) {
  const fields = {};
  if (data.name.length < MIN_NAME_LENGTH) fields.name = "Nom kamida " + MIN_NAME_LENGTH + " ta harf bo'lsin";
  if (!data.category_id) fields.category_id = "Kategoriyani tanlang";
  if (!Number.isInteger(data.price) || data.price <= 0) fields.price = "Narx musbat butun son bo'lsin";
  if (!UNITS.includes(data.unit)) fields.unit = "Birlikni tanlang";
  if (!Number.isInteger(data.stock) || data.stock < 0) fields.stock = "Qoldiq 0 yoki undan katta butun son";
  return fields;
}

// Forma yuborilganda: yangi bo'lsa POST, tahrir bo'lsa PUT
async function handleProductSubmit(event) {
  event.preventDefault();
  const data = readProductForm();
  const isEditing = editingId !== null;
  const saved = await saveFormDialog(productDialog, validateProduct(data), function () {
    return isEditing ? updateProduct(editingId, data) : createProduct(data);
  }, isEditing ? "Mahsulot yangilandi" : "Mahsulot qo'shildi");
  if (saved) loadAdminProducts();
}

// O'chirish tugmasi
async function handleDelete(product) {
  const deleted = await confirmAndDelete("\"" + product.name + "\" o'chirilsinmi?", function () {
    return deleteProduct(product.id);
  }, "Mahsulot o'chirildi");
  if (deleted) loadAdminProducts();
}

// Tugma va forma hodisalarini bir marta ulaydi
export function initAdminProducts() {
  document.getElementById("product-add").addEventListener("click", openCreateForm);
  productForm.addEventListener("submit", handleProductSubmit);
}
