# Onlayn do'kon (mini e-commerce)

SE201 Web Technologies jamoaviy loyihasi. Xaridor mahsulotlarni ko'radi, savatchaga qo'shadi va buyurtma beradi. Admin kategoriya, mahsulot va buyurtmalarni boshqaradi.

**Texnologiyalar:** Node.js, Express, SQLite, JWT, HTML/CSS/JS

## Jamoa
| A'zo | GitHub | Rol |
|---|---|---|
| Mamatsoilov Mirislom | (mirislom) | Team lead |
| (ism) | (username) | Backend |
| (ism) | (username) | Ma'lumotlar bazasi |
| Nasriddinov Sardorbek | sardorbek2611 | Frontend |
 
| Mamatsoilov Mirislom | MirislomUz | Team lead |
| Sardorbek Haytimbetov | sardor-end | Backend (#4, #6) |
| Mahmud Do'sqobilov | Mahmud-006 | Ma'lumotlar bazasi (#2, #3, #5) |
| Sardor Nasriddinov| sardorbek2611 | Frontend (#7, #8) |

## MVP
- Ro'yxatdan o'tish va kirish (customer, admin)
- Kategoriyalar va mahsulotlar
- Savatcha
- Buyurtma berish va buyurtmalar tarixi
- Admin: CRUD va buyurtma holati

## Ma'lumotlar bazasi
| Jadval | Ustunlar |
|---|---|
| users | id, name, email, password_hash, role |
| categories | id, name |
| products | id, category_id, name, description, price, stock, is_active |
| cart_items | id, user_id, product_id, quantity |
| orders | id, user_id, status, created_at |
| order_items | id, order_id, product_id, quantity, unit_price |

## API (reja)
| Metod | Manzil | Kim |
|---|---|---|
| POST | /api/auth/register, /api/auth/login | hamma |
| GET | /api/auth/me | kirgan |
| GET | /api/categories, /api/products, /api/products/:id | hamma |
| POST | /api/categories, /api/products | admin |
| PUT, DELETE | /api/categories/:id, /api/products/:id | admin |
| GET, POST | /api/cart | customer |
| PATCH, DELETE | /api/cart/:id | customer |
| POST | /api/orders | customer |
| GET | /api/orders | customer (o'ziniki), admin (hammasi) |
| PATCH | /api/orders/:id/status | admin |

## Ishga tushirish
1. Bog'liqliklarni o'rnatish: `npm install`
2. Serverni ishga tushirish: `npm start`
3. Server `http://localhost:3000` manzilida ishlaydi.

## AI jurnali
| Sana | Kim | Nima so'raldi | Nima o'zgartirildi |
|---|---|---|---|
| 03.12 | Mirislom | MVP, DB va API rejasi | (jamoa o'zgarishlari) |
| 07.12 | Mahmud (Mahmud-006) | Login va mahsulotlar sahifalari (#7) | `public/login.html`, `public/index.html`, `public/styles.css` va `public/app.js` orqali autentifikatsiya va katalog sahifalari yaratildi |
| 07.12 | Mahmud (Mahmud-006) | Savatcha API (Cart) (#5) | `src/controllers/cartController.js` va `cartRoutes.js` orqali GET, POST, PATCH, DELETE hamda ombor qoldig'i tekshiruvi yozildi |
| 06.12 | Sardorbek (sardor-end) | Categories va Products CRUD API (#4) | `categoryRoutes`, `productRoutes` va controllerlar yozildi, filter va qidiruv qo'shildi |
| 06.12 | Sardorbek (sardor-end) | Orders API va stock validation (#6) | `orderRoutes` va `orderController` yozildi, 2 bosqichli ombor tekshiruvi va bekor qilishda qaytarish qo'shildi |
| 07.12 | Mahmud (Mahmud-006) | Ma'lumotlar bazasi sxemasi va seed (#2) | `src/db/index.js` da 6 ta SQLite jadvali va `seed.js` da test ma'lumotlar yozildi |
 
