// Loyiha sozlamalari: API manzili, mock rejimi va localStorage kalitlari.
// Backend tayyor bo'lganda faqat USE_MOCK ni false qilish kifoya.

// Backend server manzili (Express, .env dagi PORT=3000)
export const API_URL = "http://localhost:3000";

// true — soxta ma'lumotlar (mock-data.js), false — haqiqiy server
export const USE_MOCK = true;

// Mock javoblari qancha kechikib kelishi (server sekinligini taqlid qiladi)
export const MOCK_DELAY_MS = 400;

// Toast xabar ekranda necha millisekund turadi
export const TOAST_DURATION_MS = 2500;

// localStorage dagi kalit nomlari bitta joyda
export const STORAGE_KEYS = {
  token: "shop_token",
  user: "shop_user",
  cart: "shop_cart",
  favorites: "shop_favorites",
  flash: "shop_flash" // sessionStorage: keyingi sahifada ko'rsatiladigan xabar
};
