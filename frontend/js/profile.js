// Profil sahifasi (profile.html): foydalanuvchi ma'lumoti, rolga qarab menyu va chiqish.
import { protectPage, logout } from "./auth.js";
import { makeElement, showLoading, showErrorState, reloadPage } from "./ui.js";
import { createIcon } from "./layout.js";

const ROLE_LABELS = { customer: "Xaridor", admin: "Administrator" };

// Menyu bandlari; roles — bandni qaysi rollar ko'radi
const MENU_ITEMS = [
  { label: "Buyurtmalarim", href: "orders.html", icon: "box", roles: ["customer"] },
  { label: "Saqlanganlar", href: "favorites.html", icon: "heart", roles: ["customer", "admin"] },
  { label: "Savat", href: "cart.html", icon: "cart", roles: ["customer"] },
  { label: "Admin panel", href: "admin.html", icon: "grid", roles: ["admin"] }
];

const profileContent = document.getElementById("profile-content");

// Yuqori qism: ism bosh harfi (avatar), ism, email va rol
function createUserCard(user) {
  const card = makeElement("section", "card profile-user");
  const avatar = makeElement("span", "profile-user__avatar", user.name.charAt(0).toUpperCase());
  avatar.setAttribute("aria-hidden", "true");
  const texts = makeElement("div", "profile-user__texts");
  texts.append(makeElement("h1", "profile-user__name", user.name));
  texts.append(makeElement("p", "profile-user__email", user.email));
  texts.append(makeElement("span", "role-badge", ROLE_LABELS[user.role] || user.role));
  card.append(avatar, texts);
  return card;
}

// Menyudagi bitta havola: ikonka, nom va ">" belgisi
function createMenuLink(item) {
  const link = makeElement("a", "menu-item");
  link.href = item.href;
  const iconWrap = makeElement("span", "menu-item__icon");
  iconWrap.append(createIcon(item.icon));
  const arrow = makeElement("span", "menu-item__arrow", "›");
  arrow.setAttribute("aria-hidden", "true");
  link.append(iconWrap, makeElement("span", "menu-item__label", item.label), arrow);
  return link;
}

// Faqat foydalanuvchi roliga mos bandlardan menyu yasaydi
function createMenu(role) {
  const nav = makeElement("nav", "card menu");
  nav.setAttribute("aria-label", "Profil menyusi");
  const list = makeElement("ul", "menu__list");
  for (const item of MENU_ITEMS) {
    if (!item.roles.includes(role)) continue;
    const listItem = makeElement("li");
    listItem.append(createMenuLink(item));
    list.append(listItem);
  }
  nav.append(list);
  return nav;
}

// "Tizimdan chiqish" tugmasi
function createLogoutButton() {
  const button = makeElement("button", "button button--secondary button--block", "Tizimdan chiqish");
  button.type = "button";
  button.addEventListener("click", logout);
  return button;
}

// Sahifani ishga tushiradi: kirmagan bo'lsa login sahifasiga yuboriladi
async function initProfilePage() {
  showLoading(profileContent);
  let user;
  try {
    user = await protectPage();
  } catch (error) {
    showErrorState(profileContent, error.message, reloadPage); // server ishlamayapti
    return;
  }
  if (!user) return;
  profileContent.replaceChildren(createUserCard(user), createMenu(user.role), createLogoutButton());
}

initProfilePage();
