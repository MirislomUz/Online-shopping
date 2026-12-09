// Demo ma'lumotlar (backend endpointlar ulanmagan holatda ham sahifa to'liq ishlashi uchun)
const FALLBACK_CATEGORIES = [
  { id: 1, name: 'Elektronika' },
  { id: 2, name: 'Kiyim-kechak' },
  { id: 3, name: 'Kitoblar' }
];

const FALLBACK_PRODUCTS = [
  { id: 1, category_id: 1, category_name: 'Elektronika', name: 'Simsiz quloqchin', description: 'Shovqinni kamaytiruvchi Bluetooth 5.3 quloqchin', price: 450000, stock: 15 },
  { id: 2, category_id: 1, category_name: 'Elektronika', name: 'Mexanik klaviatura', description: 'RGB yoritgichli ixcham dasturchilar klaviaturasi', price: 620000, stock: 10 },
  { id: 3, category_id: 2, category_name: 'Kiyim-kechak', name: 'Paxta futbolka', description: '100% tabiiy paxtadan tikilgan qora futbolka', price: 120000, stock: 30 },
  { id: 4, category_id: 3, category_name: 'Kitoblar', name: 'Clean Code (Robert Martin)', description: 'Toza va tushunarli kod yozish san’ati', price: 180000, stock: 12 }
];

let allProducts = [];

// Foydalanuvchi holatini tekshirish
function updateNavbar() {
  const userStr = localStorage.getItem('user');
  const loginLink = document.getElementById('login-link');
  const logoutBtn = document.getElementById('logout-btn');
  const greeting = document.getElementById('user-greeting');
  const adminLink = document.getElementById('admin-link');

  if (!loginLink) return;

  if (userStr) {
    const user = JSON.parse(userStr);
    loginLink.style.display = 'none';
    logoutBtn.style.display = 'inline';
    greeting.textContent = user.name || user.email;
    if (user.role === 'admin' && adminLink) {
      adminLink.style.display = 'inline';
    }
  } else {
    loginLink.style.display = 'inline';
    logoutBtn.style.display = 'none';
    greeting.textContent = '';
  }

  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = 'login.html';
    });
  }
}

// Savatcha sonini yangilash
async function updateCartBadge() {
  const badge = document.getElementById('cart-count');
  if (!badge) return;

  const token = localStorage.getItem('token');
  try {
    const res = await fetch('/api/cart', {
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    });
    if (res.ok) {
      const data = await res.json();
      const items = data.items || data || [];
      const totalQty = items.reduce((sum, item) => sum + (item.quantity || 1), 0);
      badge.textContent = totalQty;
      return;
    }
  } catch (e) {}

  const localCart = JSON.parse(localStorage.getItem('local_cart') || '[]');
  badge.textContent = localCart.reduce((sum, i) => sum + i.quantity, 0);
}

// LOGIN & REGISTER SAHIFASI MANTIQI
function initAuthPage() {
  const tabLogin = document.getElementById('tab-login');
  const tabRegister = document.getElementById('tab-register');
  const loginForm = document.getElementById('login-form');
  const registerForm = document.getElementById('register-form');
  const msgBox = document.getElementById('auth-message');

  if (!loginForm) return;

  const showMessage = (text, isError = true) => {
    msgBox.textContent = text;
    msgBox.className = isError ? 'alert alert-error' : 'alert alert-success';
  };

  tabLogin.addEventListener('click', () => {
    tabLogin.classList.add('active');
    tabRegister.classList.remove('active');
    loginForm.style.display = 'block';
    registerForm.style.display = 'none';
    msgBox.className = 'alert';
  });

  tabRegister.addEventListener('click', () => {
    tabRegister.classList.add('active');
    tabLogin.classList.remove('active');
    registerForm.style.display = 'block';
    loginForm.style.display = 'none';
    msgBox.className = 'alert';
  });

  // Kirish formasi
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();

      if (res.ok) {
        localStorage.setItem('token', data.token || 'demo-token');
        localStorage.setItem('user', JSON.stringify(data.user || { email, name: email.split('@')[0], role: email.includes('admin') ? 'admin' : 'customer' }));
        window.location.href = 'index.html';
        return;
      } else if (res.status !== 404) {
        showMessage(data.message || 'Email yoki parol noto‘g‘ri');
        return;
      }
    } catch (err) {}

    // Backend auth hali ulanmagan bo'lsa demo login
    localStorage.setItem('token', 'demo-jwt-token');
    localStorage.setItem('user', JSON.stringify({
      email,
      name: email.split('@')[0],
      role: email.includes('admin') ? 'admin' : 'customer'
    }));
    showMessage('Muvaffaqiyatli kirdingiz! Yo‘naltirilmoqda...', false);
    setTimeout(() => { window.location.href = 'index.html'; }, 700);
  });

  // Ro'yxatdan o'tish formasi
  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('reg-name').value.trim();
    const email = document.getElementById('reg-email').value.trim();
    const password = document.getElementById('reg-password').value;

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password })
      });
      const data = await res.json();

      if (res.ok) {
        showMessage('Ro‘yxatdan o‘tdingiz! Endi tizimga kiring.', false);
        tabLogin.click();
        return;
      } else if (res.status !== 404) {
        showMessage(data.message || 'Ro‘yxatdan o‘tishda xatolik');
        return;
      }
    } catch (err) {}

    localStorage.setItem('token', 'demo-jwt-token');
    localStorage.setItem('user', JSON.stringify({ name, email, role: 'customer' }));
    window.location.href = 'index.html';
  });
}

// MAHSULOTLAR KATALOGI MANTIQI
async function initProductsPage() {
  const container = document.getElementById('products-container');
  const categorySelect = document.getElementById('category-select');
  const searchInput = document.getElementById('search-input');

  if (!container) return;

  // Kategoriyalarni yuklash
  let categories = FALLBACK_CATEGORIES;
  try {
    const res = await fetch('/api/categories');
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) categories = data;
    }
  } catch (e) {}

  categories.forEach((cat) => {
    const opt = document.createElement('option');
    opt.value = cat.id;
    opt.textContent = cat.name;
    categorySelect.appendChild(opt);
  });

  // Mahsulotlarni yuklash
  allProducts = FALLBACK_PRODUCTS;
  try {
    const res = await fetch('/api/products');
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) allProducts = data;
    }
  } catch (e) {}

  const renderProducts = () => {
    const query = searchInput.value.toLowerCase().trim();
    const selectedCat = categorySelect.value;

    const filtered = allProducts.filter((p) => {
      const matchesName = p.name.toLowerCase().includes(query);
      const matchesCat = selectedCat === 'all' || String(p.category_id) === selectedCat;
      return matchesName && matchesCat;
    });

    if (filtered.length === 0) {
      container.innerHTML = '<p>Hech qanday mahsulot topilmadi.</p>';
      return;
    }

    container.innerHTML = filtered.map((p) => `
      <div class="product-card">
        <div>
          <span class="product-category">${p.category_name || 'Kategoriya #' + p.category_id}</span>
          <h3>${p.name}</h3>
          <p>${p.description || ''}</p>
        </div>
        <div>
          <div class="product-footer">
            <span class="price">${Number(p.price).toLocaleString('uz-UZ')} so'm</span>
            <span class="stock">Omborda: ${p.stock} ta</span>
          </div>
          <button class="btn btn-full" onclick="addToCart(${p.id})" ${p.stock <= 0 ? 'disabled' : ''}>
            ${p.stock > 0 ? "Savatchaga qo'shish" : "Tugagan"}
          </button>
        </div>
      </div>
    `).join('');
  };

  searchInput.addEventListener('input', renderProducts);
  categorySelect.addEventListener('change', renderProducts);
  renderProducts();
}

// Savatchaga mahsulot qo'shish
async function addToCart(productId) {
  const token = localStorage.getItem('token');
  try {
    const res = await fetch('/api/cart', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      body: JSON.stringify({ product_id: productId, quantity: 1 })
    });
    if (res.ok) {
      await updateCartBadge();
      alert("Mahsulot savatchaga qo'shildi!");
      return;
    }
  } catch (e) {}

  // Agar /api/cart ulanmagan bo'lsa localStorage orqali saqlash
  const cart = JSON.parse(localStorage.getItem('local_cart') || '[]');
  const existing = cart.find((i) => i.product_id === productId);
  if (existing) existing.quantity += 1;
  else cart.push({ product_id: productId, quantity: 1 });
  localStorage.setItem('local_cart', JSON.stringify(cart));
  updateCartBadge();
  alert("Mahsulot savatchaga qo'shildi!");
}

document.addEventListener('DOMContentLoaded', () => {
  updateNavbar();
  updateCartBadge();
  initAuthPage();
  initProductsPage();
});