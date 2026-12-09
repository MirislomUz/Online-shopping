// Mahsulot kartochkasi: rasm, saqlash (yurak), nom, narx va "+" (savatga qo'shish).
// Bosh sahifa va Saqlanganlar sahifasida bir xil ishlatiladi.
import { makeElement, createImage, formatNumber, formatUnit, showSuccess, showError } from "./ui.js";
import { createIcon, updateCartBadge } from "./layout.js";
import { addToCart, getCartCount } from "./cart.js";
import { isFavorite, toggleFavorite } from "./favorites.js";
import { isAdmin } from "./auth.js";

// Narx qatori: "24 900" (katta, yashil) + "so'm /kg" (kichik, kulrang)
function createPrice(product) {
  const price = makeElement("p", "price");
  price.append(makeElement("span", "price__value", formatNumber(product.price)));
  price.append(" ", makeElement("span", "price__unit", formatUnit(product.unit)));
  return price;
}

// "+" bosilganda: savatga qo'shadi, menyudagi raqamni yangilaydi, xabar chiqaradi
function handleAddToCart(product) {
  if (isAdmin()) {
    showError("Admin hisobidan xarid qilib bo'lmaydi");
    return;
  }
  if (!addToCart(product)) {
    showError(product.name + ": omborda boshqa qolmadi");
    return;
  }
  updateCartBadge(getCartCount());
  showSuccess(product.name + " savatga qo'shildi");
}

// "+" tugma; mahsulot tugagan bo'lsa o'chirilgan holda
function createAddButton(product) {
  const button = makeElement("button", "add-button", "+");
  button.type = "button";
  button.setAttribute("aria-label", product.name + " — savatga qo'shish");
  if (product.stock < 1) {
    button.disabled = true;
    button.setAttribute("aria-label", product.name + " — tugagan");
  }
  button.addEventListener("click", function () {
    handleAddToCart(product);
  });
  return button;
}

// Yurak tugmasining ko'rinishi: saqlangan bo'lsa ichi bo'yaladi
function setFavoriteState(button, saved) {
  button.classList.toggle("favorite-button--active", saved);
  button.setAttribute("aria-pressed", String(saved));
}

// Yurak tugmasi; onToggle — sahifa o'zgarishni bilishi kerak bo'lsa (ixtiyoriy)
function createFavoriteButton(product, onToggle) {
  const button = makeElement("button", "favorite-button");
  button.type = "button";
  button.setAttribute("aria-label", product.name + " — saqlash");
  button.append(createIcon("heart"));
  setFavoriteState(button, isFavorite(product.id));
  button.addEventListener("click", function () {
    const saved = toggleFavorite(product.id);
    setFavoriteState(button, saved);
    showSuccess(product.name + (saved ? " saqlanganlarga qo'shildi" : " saqlanganlardan olib tashlandi"));
    if (onToggle) onToggle(product, saved);
  });
  return button;
}

// Bitta mahsulot kartochkasi
export function createProductCard(product, onFavoriteToggle) {
  const card = makeElement("article", "product-card");
  const imageWrap = makeElement("div", "product-card__image-wrap");
  imageWrap.append(createImage(product.image_url, product.name, "product-card__image"));
  const footer = makeElement("div", "product-card__footer");
  footer.append(createPrice(product), createAddButton(product));
  card.append(imageWrap, createFavoriteButton(product, onFavoriteToggle));
  card.append(makeElement("h3", "product-card__name", product.name), footer);
  return card;
}
