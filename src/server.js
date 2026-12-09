require('dotenv').config();          // .env dagi qiymatlarni process.env ga yuklaydi
const express = require('express');  // Express kutubxonasini ulaydi
const path = require('path');        // papka yo'llarini to'g'ri birlashtirish uchun
const cartRoutes = require('./routes/cartRoutes'); // savatcha (Cart) API yo'llari
require('dotenv').config();
const express = require('express');
const path = require('path');

const categoryRoutes = require('./routes/categoryRoutes');
const productRoutes = require('./routes/productRoutes');
const orderRoutes = require('./routes/orderRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

// API marshrutlari (Routes)
app.use('/api/categories', categoryRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/cart', cartRoutes);    // savatcha API manzili

app.listen(PORT, () => {
  console.log(`Server http://localhost:${PORT} da ishlayapti`);
});