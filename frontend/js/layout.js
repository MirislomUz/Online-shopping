// Har bir sahifadagi umumiy qism: yuqori header, tungi rejim va pastki navigatsiya.
import { makeElement, showToast, showSavedFlash } from "./ui.js";
import { getCartCount } from "./cart.js";
import { getCurrentUser, logout } from "./auth.js";

const ICONS = {
  home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  cart: '<path d="M3 4h2l2.4 10.2a1 1 0 0 0 1 .8h8.9a1 1 0 0 0 1-.8L20 8H6.2"/><circle cx="9" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  bell: '<path d="M18 16v-5a6 6 0 0 0-12 0v5l-2 2h16z"/><path d="M10 21h4"/>',
  pin: '<path fill-rule="evenodd" d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 4.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  pencil: '<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
  box: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5"/><path d="M12 13v8"/>',
  trash: '<path d="M4 7h16"/><path d="M10 11v6M14 11v6"/><path d="M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12"/><path d="M9 7V4h6v3"/>',
  logout: '<path d="M9 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h3"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
  grid: '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>'
};

const NAV_ITEMS = [
  { page: "home", href: "index.html", label: "Asosiy", icon: "home" },
  { page: "favorites", href: "favorites.html", label: "Saqlanganlar", icon: "heart" },
  { page: "cart", href: "cart.html", label: "Savat", icon: "cart" },
  { page: "profile", href: "profile.html", label: "Profil", icon: "user" }
];

const LOCATION_TEXT = "Toshkent sh.";
const THEME_KEY = "online_shop_theme";

function applySavedTheme() {
  const saved = localStorage.getItem(THEME_KEY) || "light";
  document.documentElement.setAttribute("data-theme", saved);
  return saved;
}

export function createIcon(name, filled) {
  const icon = makeElement("span", filled ? "icon icon--filled" : "icon");
  icon.setAttribute("aria-hidden", "true");
  icon.innerHTML = '<svg viewBox="0 0 24 24">' + ICONS[name] + "</svg>";
  return icon;
}

function createLocationBlock() {
  const block = makeElement("div", "location");
  const texts = makeElement("div", "location__texts");
  texts.append(makeElement("p", "location__label", "Joylashuvingiz:"));
  texts.append(makeElement("p", "location__value", LOCATION_TEXT));
  block.append(createIcon("pin", true), texts);
  return block;
}

function createThemeButton() {
  const button = makeElement("button", "icon-button theme-toggle-btn");
  button.type = "button";
  const isDark = document.documentElement.getAttribute("data-theme") === "dark";
  button.setAttribute("aria-label", isDark ? "Kunduzgi rejim" : "Tungi rejim");
  button.title = isDark ? "Kunduzgi rejim" : "Tungi rejim";
  button.append(createIcon(isDark ? "sun" : "moon"));

  button.addEventListener("click", function () {
    const current = document.documentElement.getAttribute("data-theme");
    const next = current === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem(THEME_KEY, next);
    button.replaceChildren(createIcon(next === "dark" ? "sun" : "moon"));
    button.title = next === "dark" ? "Kunduzgi rejim" : "Tungi rejim";
  });

  return button;
}

function createBellButton() {
  const button = makeElement("button", "icon-button");
  button.type = "button";
  button.setAttribute("aria-label", "Bildirishnomalar");
  button.append(createIcon("bell"));
  button.addEventListener("click", function () {
    showToast("Yangi bildirishnomalar yo'q");
  });
  return button;
}

function createHeaderLink(text, href) {
  const link = makeElement("a", "header-link", text);
  link.href = href;
  return link;
}

function createLogoutButton() {
  const button = makeElement("button", "icon-button");
  button.type = "button";
  button.setAttribute("aria-label", "Chiqish");
  button.title = "Chiqish";
  button.append(createIcon("logout"));
  button.addEventListener("click", logout);
  return button;
}

function createHeaderActions() {
  const actions = makeElement("div", "header__actions");
  const user = getCurrentUser();
  if (!user) {
    actions.append(createHeaderLink("Kirish", "login.html"));
  } else if (user.role === "admin") {
    actions.append(createHeaderLink("Admin", "admin.html"));
  }
  actions.append(createThemeButton(), createBellButton());
  if (user) actions.append(createLogoutButton());
  return actions;
}

function renderHeader() {
  const header = document.getElementById("app-header");
  if (!header) return;
  const inner = makeElement("div", "header__inner container");
  inner.append(createLocationBlock(), createHeaderActions());
  header.replaceChildren(inner);
}

function createNavLink(item, isActive) {
  const link = makeElement("a", "bottom-nav__link");
  link.href = item.href;
  if (isActive) {
    link.classList.add("bottom-nav__link--active");
    link.setAttribute("aria-current", "page");
  }
  link.append(createIcon(item.icon), makeElement("span", "bottom-nav__label", item.label));
  if (item.page === "cart") {
    const badge = makeElement("span", "bottom-nav__badge");
    badge.id = "cart-badge";
    badge.hidden = true;
    link.append(badge);
  }
  return link;
}

function renderBottomNav() {
  const nav = document.getElementById("bottom-nav");
  if (!nav) return;
  const currentPage = document.body.dataset.page;
  const list = makeElement("ul", "bottom-nav__list");
  for (const item of NAV_ITEMS) {
    const listItem = makeElement("li");
    listItem.append(createNavLink(item, item.page === currentPage));
    list.append(listItem);
  }
  nav.replaceChildren(list);
}

export function updateCartBadge(count) {
  const badge = document.getElementById("cart-badge");
  if (!badge) return;
  badge.textContent = count > 99 ? "99+" : String(count);
  badge.hidden = count === 0;
}

function addSkipLink() {
  if (!document.getElementById("main")) return;
  const link = makeElement("a", "skip-link", "Asosiy qismga o'tish");
  link.href = "#main";
  document.body.prepend(link);
}

applySavedTheme();
addSkipLink();
renderHeader();
renderBottomNav();
updateCartBadge(getCartCount());
showSavedFlash();