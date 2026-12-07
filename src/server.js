require('dotenv').config();          // .env dagi qiymatlarni process.env ga yuklaydi
const express = require('express');  // Express kutubxonasini ulaydi
const path = require('path');        // papka yo'llarini to'g'ri birlashtirish uchun
const cartRoutes = require('./routes/cartRoutes'); // savatcha (Cart) API yo'llari

const app = express();               // ilova obyektini yaratadi
const PORT = process.env.PORT || 3000;

app.use(express.json());             // so'rovlar bilan kelgan JSON ni o'qiydi
app.use(express.static(path.join(__dirname, '..', 'public'))); // public papkadagi HTML/CSS/JS ni beradi

app.get('/api/health', (req, res) => {   // server ishlayotganini tekshirish uchun
  res.json({ status: 'ok' });
});

app.use('/api/cart', cartRoutes);    // savatcha API manzili

app.listen(PORT, () => {
  console.log(`Server http://localhost:${PORT} da ishlayapti`);
});