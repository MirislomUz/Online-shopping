// Admin formalari uchun umumiy yordamchilar: dialog oynani ochish, formani to'ldirish,
// saqlash (validatsiya → API → xabar) va tasdiqlab o'chirish.
import { handleApiError } from "./auth.js";
import { makeElement, showFieldErrors, showFormAlert, setButtonLoading, showSuccess } from "./ui.js";

// Forma maydonlarini obyektdan to'ldiradi (tahrirlash) yoki faqat tozalaydi (data yo'q bo'lsa)
function fillForm(form, data) {
  form.reset();
  showFieldErrors(form, {});
  showFormAlert(form, "");
  if (!data) return;
  for (const element of form.elements) {
    if (!element.name || !(element.name in data)) continue;
    const value = data[element.name];
    if (element.type === "checkbox") {
      element.checked = Boolean(value);
    } else {
      element.value = value === null ? "" : value;
    }
  }
}

// Dialog oynani sarlavha va ma'lumot bilan ochadi
export function openFormDialog(dialog, title, data) {
  dialog.querySelector(".dialog__title").textContent = title;
  fillForm(dialog.querySelector("form"), data);
  dialog.showModal(); // brauzerning o'z modal oynasi: fon bosilmaydi, Esc bilan yopiladi
}

// Formani saqlaydi. fields — validatsiya xatolari, saveRequest — API ni chaqiruvchi funksiya.
// Muvaffaqiyatli bo'lsa true qaytaradi.
export async function saveFormDialog(dialog, fields, saveRequest, successText) {
  const form = dialog.querySelector("form");
  showFormAlert(form, "");
  showFieldErrors(form, fields);
  if (Object.keys(fields).length > 0) return false;
  const button = form.querySelector("button[type='submit']");
  setButtonLoading(button, true);
  try {
    await saveRequest();
    dialog.close();
    showSuccess(successText);
    return true;
  } catch (error) {
    if (error.status === 401) handleApiError(error);
    showFieldErrors(form, error.fields || {}); // 400: maydon ostida
    showFormAlert(form, error.message);        // 400/403/404: forma tepasida
    return false;
  } finally {
    setButtonLoading(button, false);
  }
}

// "Rostdan o'chirilsinmi?" deb so'raydi, keyin o'chiradi. Muvaffaqiyatli bo'lsa true.
export async function confirmAndDelete(question, deleteRequest, successText) {
  if (!window.confirm(question)) return false;
  try {
    await deleteRequest();
    showSuccess(successText);
    return true;
  } catch (error) {
    handleApiError(error); // masalan 400: "Bu kategoriyada mahsulotlar bor"
    return false;
  }
}

// [data-close-dialog] tugmalari o'z dialog oynasini yopadi ("Bekor qilish", "×")
export function initDialogCloseButtons() {
  for (const button of document.querySelectorAll("[data-close-dialog]")) {
    button.addEventListener("click", function () {
      button.closest("dialog").close();
    });
  }
}

// Jadval qatoridagi kichik ikonka tugma (tahrirlash, o'chirish)
export function createRowButton(iconElement, label, onClick) {
  const button = makeElement("button", "icon-button");
  button.type = "button";
  button.setAttribute("aria-label", label);
  button.title = label;
  button.append(iconElement);
  button.addEventListener("click", onClick);
  return button;
}
