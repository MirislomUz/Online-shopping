require('dotenv').config();          // .env dagi qiymatlarni process.env ga yuklaydi
const express = require('express');  // Express kutubxonasini ulaydi
const path = require('path');        // papka yo'llarini to'g'ri birlashtirish uchun

const categoryRoutes = require('./routes/categoryRoutes');
const productRoutes = require('./routes/productRoutes');

const app = express();               // ilova obyektini yaratadi
const PORT = process.env.PORT || 3000;

app.use(express.json());             // so'rovlar bilan kelgan JSON ni o'qiydi
app.use(express.static(path.join(__dirname, '..', 'public'))); // public papkadagi HTML/CSS/JS ni beradi

// API marshrutlari (Routes)
app.use('/api/categories', categoryRoutes);
app.use('/api/products', productRoutes);

app.get('/api/health', (req, res) => {   // server ishlayotganini tekshirish uchun
  res.json({ status: 'ok' });
});

app.listen(PORT, () => {
  console.log(`Server http://localhost:${PORT} da ishlayapti`);
});