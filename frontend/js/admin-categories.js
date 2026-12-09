// Admin: kategoriyalar CRUD — ro'yxat, qo'shish, tahrirlash, o'chirish.
import { getCategories, createCategory, updateCategory, deleteCategory } from "./api.js";
import { handleApiError } from "./auth.js";
import { makeElement, createImage, readForm, showLoading, showEmpty, showErrorState } from "./ui.js";
import { createIcon } from "./layout.js";
import { openFormDialog, saveFormDialog, confirmAndDelete, createRowButton } from "./admin-form.js";

const MIN_NAME_LENGTH = 2;

const categoryList = document.getElementById("admin-categories");
const categoryDialog = document.getElementById("category-dialog");
const categoryForm = document.getElementById("category-form");

let editingId = null; // null — yangi kategoriya, raqam — tahrirlanayotgani

// Bitta kategoriya qatori: dumaloq rasm, nom, tugmalar
function createCategoryRow(category) {
  const row = makeElement("li", "admin-row");
  const imageWrap = makeElement("div", "admin-row__image admin-row__image--round");
  imageWrap.append(createImage(category.image_url, category.name, ""));
  const info = makeElement("div", "admin-row__info");
  info.append(makeElement("h3", "admin-row__title", category.name));
  const actions = makeElement("div", "admin-row__actions");
  actions.append(
    createRowButton(createIcon("pencil"), category.name + " — tahrirlash", function () { openEditForm(category); }),
    createRowButton(createIcon("trash"), category.name + " — o'chirish", function () { handleDelete(category); })
  );
  row.append(imageWrap, info, actions);
  return row;
}

// Ro'yxatni serverdan yuklab chizadi
export async function loadAdminCategories() {
  showLoading(categoryList);
  try {
    const categories = await getCategories();
    if (categories.length === 0) {
      showEmpty(categoryList, "Hali kategoriya yo'q. \"Yangi kategoriya\" tugmasini bosing.");
      return;
    }
    const list = makeElement("ul", "admin-list");
    list.append(...categories.map(createCategoryRow));
    categoryList.replaceChildren(list);
  } catch (error) {
    if (error.status === 401) handleApiError(error);
    else showErrorState(categoryList, error.message, loadAdminCategories);
  }
}

// "Yangi kategoriya" oynasi
function openCreateForm() {
  editingId = null;
  openFormDialog(categoryDialog, "Yangi kategoriya", null);
}

// "Tahrirlash" oynasi
function openEditForm(category) {
  editingId = category.id;
  openFormDialog(categoryDialog, "Kategoriyani tahrirlash", category);
}

// Kategoriya maydonlarini tekshiradi
function validateCategory(data) {
  const fields = {};
  if (data.name.length < MIN_NAME_LENGTH) fields.name = "Nom kamida " + MIN_NAME_LENGTH + " ta harf bo'lsin";
  return fields;
}

// Forma yuborilganda: yangi bo'lsa POST, tahrir bo'lsa PUT
async function handleCategorySubmit(event) {
  event.preventDefault();
  const values = readForm(categoryForm);
  const data = { name: values.name, image_url: values.image_url };
  const isEditing = editingId !== null;
  const saved = await saveFormDialog(categoryDialog, validateCategory(data), function () {
    return isEditing ? updateCategory(editingId, data) : createCategory(data);
  }, isEditing ? "Kategoriya yangilandi" : "Kategoriya qo'shildi");
  if (saved) loadAdminCategories();
}

// O'chirish: ichida mahsulot bo'lsa server 400 qaytaradi va xabar chiqadi
async function handleDelete(category) {
  const deleted = await confirmAndDelete("\"" + category.name + "\" kategoriyasi o'chirilsinmi?", function () {
    return deleteCategory(category.id);
  }, "Kategoriya o'chirildi");
  if (deleted) loadAdminCategories();
}

// Tugma va forma hodisalarini bir marta ulaydi
export function initAdminCategories() {
  document.getElementById("category-add").addEventListener("click", openCreateForm);
  categoryForm.addEventListener("submit", handleCategorySubmit);
}
