// Saqlanganlar sahifasi (favorites.html): yurak bosilgan mahsulotlar ro'yxati.
// Kirish shart emas — ro'yxat shu brauzerning localStorage ida saqlanadi.
import { getProducts } from "./api.js";
import { getFavoriteIds, saveFavoriteIds } from "./favorites.js";
import { createProductCard } from "./product-card.js";
import { makeElement, showLoading, showEmpty, showErrorState } from "./ui.js";

const favoritesGrid = document.getElementById("favorites-grid");

// Bo'sh holat: matn va bosh sahifaga havola
function renderEmptyFavorites() {
  showEmpty(favoritesGrid, "Saqlangan mahsulotlar yo'q. Yoqqan mahsulotdagi yurakchani bosing.");
  const shopLink = makeElement("a", "button", "Mahsulotlarni ko'rish");
  shopLink.href = "index.html";
  favoritesGrid.querySelector(".state").append(shopLink);
}

// Yurak qayta bosilib, saqlanganlardan olib tashlanganda kartochka ham yo'qoladi
function handleFavoriteToggle(product, saved) {
  if (saved) return;
  const card = favoritesGrid.querySelector("[data-product-id='" + product.id + "']");
  if (card) card.remove();
  if (getFavoriteIds().length === 0) renderEmptyFavorites();
}

// Kartochkalarni chizadi
function renderFavorites(products) {
  if (products.length === 0) {
    renderEmptyFavorites();
    return;
  }
  const cards = products.map(function (product) {
    const card = createProductCard(product, handleFavoriteToggle);
    card.dataset.productId = product.id;
    return card;
  });
  favoritesGrid.replaceChildren(...cards);
}

// Mahsulotlarni serverdan olib, faqat saqlanganlarini qoldiradi
async function loadFavorites() {
  const ids = getFavoriteIds();
  if (ids.length === 0) {
    renderEmptyFavorites();
    return;
  }
  showLoading(favoritesGrid);
  try {
    const products = await getProducts();
    const favorites = products.filter(function (product) { return ids.includes(product.id); });
    // O'chirilgan yoki sotuvdan olingan mahsulot id lari ro'yxatdan tozalanadi
    saveFavoriteIds(favorites.map(function (product) { return product.id; }));
    renderFavorites(favorites);
  } catch (error) {
    showErrorState(favoritesGrid, error.message, loadFavorites);
  }
}

loadFavorites();
