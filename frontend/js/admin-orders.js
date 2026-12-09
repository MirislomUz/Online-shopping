// Admin: barcha buyurtmalar ro'yxati, holat bo'yicha filtr va holatni o'zgartirish.
import { getOrders, updateOrderStatus } from "./api.js";
import { handleApiError } from "./auth.js";
import { makeElement, formatPrice, formatDate, createLineRow, ORDER_STATUS_LABELS, showLoading, showEmpty, showErrorState, showSuccess } from "./ui.js";

const orderList = document.getElementById("admin-orders");
const statusFilter = document.getElementById("order-filter");

let allOrders = []; // filtr o'zgarganda serverga qayta so'rov yubormaslik uchun

// Holat tanlovi (select): o'zgarsa darhol serverga yuboriladi
function createStatusSelect(order) {
  const select = makeElement("select", "form__input status-select");
  select.setAttribute("aria-label", "Buyurtma №" + order.id + " holati");
  for (const status in ORDER_STATUS_LABELS) {
    const option = makeElement("option", "", ORDER_STATUS_LABELS[status]);
    option.value = status;
    select.append(option);
  }
  select.value = order.status;
  select.addEventListener("change", function () {
    changeStatus(order, select);
  });
  return select;
}

// Holatni serverda o'zgartiradi; xato bo'lsa eski qiymat qaytariladi
async function changeStatus(order, select) {
  select.disabled = true;
  try {
    const updated = await updateOrderStatus(order.id, select.value);
    order.status = updated.status;
    showSuccess("Buyurtma №" + order.id + ": " + ORDER_STATUS_LABELS[updated.status]);
  } catch (error) {
    select.value = order.status;
    handleApiError(error);
  }
  select.disabled = false;
}

// Buyurtma tarkibi: "Banan × 2 .... 49 800 so'm"
function createItemsList(items) {
  const list = makeElement("ul", "line-list");
  for (const item of items) {
    list.append(createLineRow(item.name, item.quantity, item.unit_price));
  }
  return list;
}

// Mijoz ma'lumoti: ism, telefon (bosilsa qo'ng'iroq), manzil, izoh
function createCustomerInfo(order) {
  const info = makeElement("div", "order__customer");
  info.append(makeElement("p", "order__customer-name", order.user.name));
  const phone = makeElement("a", "", order.phone);
  phone.href = "tel:" + order.phone;
  info.append(phone, makeElement("p", "order__address", order.address));
  if (order.note) info.append(makeElement("p", "order__address", "Izoh: " + order.note));
  return info;
}

// Bitta buyurtma kartochkasi
function createOrderCard(order) {
  const card = makeElement("article", "card order");
  const head = makeElement("div", "order__head");
  const title = makeElement("div");
  title.append(makeElement("h3", "order__title", "Buyurtma №" + order.id));
  title.append(makeElement("p", "order__date", formatDate(order.created_at)));
  head.append(title, createStatusSelect(order));
  const foot = makeElement("div", "order__foot");
  foot.append(createCustomerInfo(order), makeElement("p", "order__total", formatPrice(order.total)));
  card.append(head, createItemsList(order.items), foot);
  return card;
}

// Filtrga mos buyurtmalarni chizadi
function renderOrders() {
  const status = statusFilter.value;
  const orders = allOrders.filter(function (order) { return status === "" || order.status === status; });
  if (orders.length === 0) {
    showEmpty(orderList, "Bu holatdagi buyurtmalar yo'q");
    return;
  }
  orderList.replaceChildren(...orders.map(createOrderCard));
}

// Buyurtmalarni serverdan yuklaydi (yangilari tepada)
export async function loadAdminOrders() {
  showLoading(orderList);
  try {
    allOrders = await getOrders();
    allOrders.sort(function (a, b) { return new Date(b.created_at) - new Date(a.created_at); });
    renderOrders();
  } catch (error) {
    if (error.status === 401) handleApiError(error);
    else showErrorState(orderList, error.message, loadAdminOrders);
  }
}

// Filtr tanlovini to'ldiradi va hodisani ulaydi
export function initAdminOrders() {
  for (const status in ORDER_STATUS_LABELS) {
    const option = makeElement("option", "", ORDER_STATUS_LABELS[status]);
    option.value = status;
    statusFilter.append(option);
  }
  statusFilter.addEventListener("change", renderOrders);
}
