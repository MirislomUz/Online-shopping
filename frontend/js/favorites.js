// Saqlangan (sevimli) mahsulotlar: localStorage da faqat mahsulot id lari saqlanadi.
// Mahsulot ma'lumoti har safar serverdan olinadi — narx eskirib qolmaydi.
import { STORAGE_KEYS } from "./config.js";

// Saqlangan id lar ro'yxati: [1, 5, 9]
export function getFavoriteIds() {
  const saved = localStorage.getItem(STORAGE_KEYS.favorites);
  if (!saved) return [];
  try {
    return JSON.parse(saved);
  } catch (error) {
    return [];
  }
}

// id lar ro'yxatini localStorage ga yozadi
export function saveFavoriteIds(ids) {
  localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(ids));
}

// Mahsulot saqlanganmi
export function isFavorite(productId) {
  return getFavoriteIds().includes(productId);
}

// Saqlangan bo'lsa olib tashlaydi, bo'lmasa qo'shadi; yangi holatni qaytaradi
export function toggleFavorite(productId) {
  const ids = getFavoriteIds();
  if (ids.includes(productId)) {
    saveFavoriteIds(ids.filter(function (id) { return id !== productId; }));
    return false;
  }
  ids.push(productId);
  saveFavoriteIds(ids);
  return true;
}
