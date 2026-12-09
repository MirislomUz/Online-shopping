# API shartnomasi (v1)

Frontend shu hujjat asosida yozilgan. Backend javoblari shu formatda bo'lsa, frontendda faqat `js/config.js` da `USE_MOCK = false` qilinadi, boshqa hech narsa o'zgarmaydi.

Shartnomaning ishlaydigan namunasi: `frontend/js/mock-data.js`. Unda har bir endpoint, validatsiya va xato shu hujjatdagidek yozilgan. Biror joyda shubha bo'lsa, o'sha faylga qarang.

---

## 1. Umumiy qoidalar

| Qoida | Qiymat |
|---|---|
| Manzil | `http://localhost:3000`, hamma endpointlar `/api/...` bilan boshlanadi |
| Format | So'rov va javob: `Content-Type: application/json` |
| Token | Himoyalangan endpointlarga `Authorization: Bearer <token>` (JWT) yuboriladi |
| Rollar | `"customer"` va `"admin"` |
| Narx | Butun son, so'mda: `24900` (kasr yo'q) |
| id | Butun son: `1`, `2`... |
| Sana | ISO 8601, UTC: `"2026-12-05T10:00:00Z"` |
| CORS | Ruxsat berilishi kerak, chunki frontend boshqa portda ochiladi (masalan, `http://localhost:5500`) |

### Xato formati

Barcha xatolarda body bir xil ko'rinishda bo'ladi:

```json
{ "error": "Email yoki parol noto'g'ri" }
```

400 (validatsiya) xatosida qaysi maydon noto'g'ri ekani ham yuboriladi. Frontend `fields` dagi xabarni tegishli maydon ostida, `error` ni esa forma tepasida ko'rsatadi:

```json
{
  "error": "Ma'lumotlar noto'g'ri to'ldirilgan",
  "fields": {
    "email": "Bu email bilan ro'yxatdan o'tilgan",
    "password": "Parol kamida 6 ta belgi bo'lsin"
  }
}
```

`fields` dagi kalitlar so'rov maydonlari bilan **aynan bir xil** nomlanishi kerak (`name`, `email`, `category_id`...).

### Status kodlari

| Kod | Qachon | Frontend nima qiladi |
|---|---|---|
| `200` | Muvaffaqiyatli o'qish yoki o'zgartirish | Ma'lumotni ko'rsatadi |
| `201` | Yangi narsa yaratildi | Ma'lumotni ko'rsatadi |
| `204` | O'chirildi (**body bo'sh**) | "O'chirildi" xabarini chiqaradi |
| `400` | Validatsiya xatosi | Maydon ostida va forma tepasida ko'rsatadi |
| `401` | Token yo'q, noto'g'ri yoki eskirgan; login paytida noto'g'ri parol | Tokenni o'chiradi va kirish sahifasiga yuboradi (login formasida esa xabarni ko'rsatadi) |
| `403` | Token to'g'ri, lekin rol yetmaydi | "Ruxsatingiz yo'q" xabarini chiqaradi |
| `404` | id bo'yicha topilmadi | `error` xabarini ko'rsatadi |

> **Muhim:** 401 va 403 ni aralashtirmang. 401 kelsa frontend foydalanuvchini tizimdan chiqaradi, 403 kelsa faqat xabar ko'rsatadi.

---

## 2. Obyektlar

### user

```json
{ "id": 1, "name": "Ali Valiyev", "email": "ali@mail.uz", "role": "customer" }
```

Javobda **parol yoki password_hash hech qachon qaytmasin**.

### category

```json
{ "id": 1, "name": "Mevalar", "image_url": "img/mevalar.png" }
```

### product

```json
{
  "id": 1,
  "category_id": 1,
  "name": "Banan",
  "description": "Ekvador banani",
  "price": 24900,
  "unit": "kg",
  "stock": 40,
  "image_url": "img/banan.png",
  "is_active": true
}
```

- `unit` faqat shu qiymatlardan biri: `"kg"`, `"dona"`, `"l"`.
- `is_active: false` bo'lsa, mahsulot xaridorlarga ko'rinmaydi.
- `image_url` bo'sh satr (`""`) bo'lishi mumkin, bu holda frontend zaxira rasm qo'yadi.

### order

```json
{
  "id": 7,
  "user": { "id": 2, "name": "Ali Valiyev" },
  "status": "pending",
  "address": "Toshkent, Chilonzor 9-kvartal, 12-uy",
  "phone": "+998901234567",
  "note": "",
  "total": 69700,
  "created_at": "2026-12-05T10:00:00Z",
  "items": [
    { "product_id": 1, "name": "Banan", "quantity": 2, "unit_price": 24900 },
    { "product_id": 2, "name": "Olma", "quantity": 1, "unit_price": 19900 }
  ]
}
```

- `status` faqat shu qiymatlardan biri: `"pending"`, `"confirmed"`, `"delivered"`, `"cancelled"`. Frontend ularni o'zbekchaga o'giradi: Kutilmoqda, Tasdiqlangan, Yetkazilgan, Bekor qilingan.
- `total` jadvalda saqlanmaydi: `order_items` dan `quantity × unit_price` yig'indisi sifatida hisoblanadi.
- `items[].name` — `products` jadvalidan JOIN bilan olinadi.
- `user` — `users` jadvalidan JOIN bilan olinadi (admin ro'yxatida kerak).

---

## 3. Auth

### POST `/api/auth/register` — hamma

So'rov:
```json
{ "name": "Ali Valiyev", "email": "ali@mail.uz", "password": "user123" }
```

Javob `201`:
```json
{ "token": "eyJhbGciOi...", "user": { "id": 2, "name": "Ali Valiyev", "email": "ali@mail.uz", "role": "customer" } }
```

- Ro'yxatdan o'tgan foydalanuvchi **doim** `"customer"` bo'ladi. So'rovda `role` kelsa ham e'tiborga olinmaydi. Admin bazada qo'lda yaratiladi.
- Ro'yxatdan o'tgach foydalanuvchi darhol tizimga kirgan hisoblanadi, shuning uchun javobda token qaytadi.

Xatolar:

| Kod | Holat | `fields` |
|---|---|---|
| 400 | Ism 2 harfdan qisqa | `name` |
| 400 | Email formati noto'g'ri | `email` |
| 400 | Parol 6 belgidan qisqa | `password` |
| 400 | Email band | `email: "Bu email bilan ro'yxatdan o'tilgan"` |

### POST `/api/auth/login` — hamma

So'rov:
```json
{ "email": "ali@mail.uz", "password": "user123" }
```

Javob `200`: register bilan bir xil, `{ "token", "user" }`.

| Kod | Holat |
|---|---|
| 400 | Email yoki parol bo'sh |
| 401 | Email yoki parol noto'g'ri: `{ "error": "Email yoki parol noto'g'ri" }` |

> Xavfsizlik uchun "bunday email yo'q" va "parol noto'g'ri" holatlariga **bir xil** xabar qaytarilsin.

### GET `/api/auth/me` — kirgan foydalanuvchi

Javob `200`:
```json
{ "user": { "id": 2, "name": "Ali Valiyev", "email": "ali@mail.uz", "role": "customer" } }
```

| Kod | Holat |
|---|---|
| 401 | Token yo'q, noto'g'ri yoki eskirgan |

Frontend bu endpointni har bir himoyalangan sahifa (profil, buyurtmalar, admin) ochilganda chaqiradi va rolni shu javobdan oladi.

---

## 4. Kategoriyalar

| Metod | Manzil | Kim | So'rov | Javob |
|---|---|---|---|---|
| GET | `/api/categories` | hamma | — | `200` `[category]` |
| POST | `/api/categories` | admin | `{ "name", "image_url" }` | `201` `category` |
| PUT | `/api/categories/:id` | admin | `{ "name", "image_url" }` | `200` `category` |
| DELETE | `/api/categories/:id` | admin | — | `204` |

Validatsiya (POST, PUT):

| Maydon | Qoida | Xabar |
|---|---|---|
| `name` | Majburiy, kamida 2 belgi | `"Nom kamida 2 ta harf bo'lsin"` |
| `image_url` | Ixtiyoriy | — |

Xatolar:

| Kod | Holat |
|---|---|
| 400 | Validatsiya xatosi |
| 400 | DELETE: kategoriyada mahsulot bor → `{ "error": "Bu kategoriyada mahsulotlar bor. Avval ularni o'chiring" }` |
| 401 | Token yo'q |
| 403 | Admin emas |
| 404 | Kategoriya topilmadi |

---

## 5. Mahsulotlar

| Metod | Manzil | Kim | So'rov | Javob |
|---|---|---|---|---|
| GET | `/api/products` | hamma | query parametrlari pastda | `200` `[product]` |
| GET | `/api/products/:id` | hamma | — | `200` `product` |
| POST | `/api/products` | admin | product (`id`siz) | `201` `product` |
| PUT | `/api/products/:id` | admin | product (`id`siz) | `200` `product` |
| DELETE | `/api/products/:id` | admin | — | `204` |

### GET `/api/products` parametrlari

| Parametr | Misol | Ma'nosi |
|---|---|---|
| `search` | `?search=olma` | Nomida shu matn bor mahsulotlar (katta-kichik harf farqsiz) |
| `category_id` | `?category_id=1` | Faqat shu kategoriya |

Ikkala parametr ham ixtiyoriy va birga kelishi mumkin: `?search=ol&category_id=1`.

**Kim nimani ko'radi:**
- Mehmon va customer faqat `is_active = true` mahsulotlarni ko'radi.
- Admin (token bilan) **hamma** mahsulotlarni ko'radi, yashirinlarini ham. Admin panel shunga tayanadi.

### Validatsiya (POST, PUT)

| Maydon | Qoida | Xabar |
|---|---|---|
| `name` | Majburiy, kamida 2 belgi | `"Nom kamida 2 ta harf bo'lsin"` |
| `category_id` | Mavjud kategoriya id si | `"Kategoriyani tanlang"` |
| `price` | Butun son, > 0 | `"Narx 0 dan katta bo'lsin"` |
| `stock` | Butun son, ≥ 0 | `"Qoldiq manfiy bo'lmasin"` |
| `unit` | `"kg"`, `"dona"` yoki `"l"` | `"O'lchov birligini tanlang"` |
| `description` | Ixtiyoriy | — |
| `image_url` | Ixtiyoriy | — |
| `is_active` | Boolean, kelmasa `true` | — |

Frontend raqamlarni raqam turida yuboradi (`"price": 24900`, satr emas).

Xatolar: 400 (validatsiya), 401, 403, 404 (`"Mahsulot topilmadi"`).

---

## 6. Buyurtmalar

| Metod | Manzil | Kim | So'rov | Javob |
|---|---|---|---|---|
| POST | `/api/orders` | **faqat customer** | pastda | `201` `order` |
| GET | `/api/orders` | customer: o'ziniki; admin: hammasi | — | `200` `[order]` |
| PATCH | `/api/orders/:id/status` | admin | `{ "status": "confirmed" }` | `200` `order` |

### POST `/api/orders`

So'rov:
```json
{
  "items": [
    { "product_id": 1, "quantity": 2 },
    { "product_id": 7, "quantity": 3 }
  ],
  "address": "Toshkent, Yunusobod 4-kvartal, 12-uy",
  "phone": "+998901234567",
  "note": "Eshik kodi 12"
}
```

Savat frontendda (`localStorage`) saqlanadi va buyurtma paytida `items` sifatida yuboriladi. Shuning uchun **`/api/cart` endpointlari frontendda ishlatilmaydi**.

Backend shu ishlarni bajarishi kerak:
1. Har bir mahsulot mavjudligini, `is_active` ekanini va `stock` yetarliligini tekshirish.
2. `unit_price` ni **bazadagi narxdan** olish. Frontend narx yubormaydi va unga ishonib bo'lmaydi.
3. `orders` va `order_items` ga yozish, `status = "pending"`.
4. Har bir mahsulotning `stock` ini `quantity` ga kamaytirish.
5. 2–4-qadamlarni bitta tranzaksiyada bajarish, toki yarim yozilgan buyurtma qolmasin.

Validatsiya:

| Maydon | Qoida | Xabar |
|---|---|---|
| `items` | Kamida 1 ta element | `"Savat bo'sh"` |
| `items` | Mahsulot topilmadi yoki `is_active = false` | `"Savatdagi mahsulot sotuvda yo'q"` |
| `items` | `quantity` < 1 yoki > `stock` | `"Banan yetarli emas (qoldiq: 40)"` |
| `address` | Kamida 5 belgi | `"Manzilni to'liq yozing"` |
| `phone` | `+998` va 9 ta raqam: `^\+998\d{9}$` | `"Telefon +998XXXXXXXXX ko'rinishida bo'lsin"` |
| `note` | Ixtiyoriy, 200 belgigacha | — |

`items` bo'yicha xato `fields.items` da keladi. Bu maydon uchun formada input yo'q, shuning uchun frontend uni forma tepasida ko'rsatadi:

```json
{ "error": "Ma'lumotlar noto'g'ri to'ldirilgan", "fields": { "items": "Banan yetarli emas (qoldiq: 40)" } }
```

Frontend telefonni bo'sh joy va chiziqlarsiz yuboradi (`+998901234567`).

| Kod | Holat |
|---|---|
| 400 | Validatsiya xatosi |
| 401 | Token yo'q |
| 403 | Admin buyurtma bermoqchi |

### GET `/api/orders`

- Customer faqat **o'z** buyurtmalarini oladi.
- Admin **hamma** buyurtmalarni oladi.
- Har bir buyurtmada `items` (nomlari bilan), `user` va `total` bo'lishi shart.
- Tartib muhim emas: frontend `created_at` bo'yicha o'zi saralaydi.

### PATCH `/api/orders/:id/status`

So'rov: `{ "status": "delivered" }`. Javob: yangilangan `order`.

| Kod | Holat |
|---|---|
| 400 | `status` ruxsat etilgan 4 qiymatdan biri emas: `{ "error": "Noto'g'ri holat" }` |
| 401 / 403 | Token yo'q / admin emas |
| 404 | `"Buyurtma topilmadi"` |

---

## 7. Ma'lumotlar bazasiga o'zgartirishlar

README'dagi jadvallarga frontend uchun quyidagilar kerak:

| Jadval | Qo'shiladigan ustun | Turi | Nima uchun |
|---|---|---|---|
| `categories` | `image_url` | TEXT, bo'sh bo'lishi mumkin | Kategoriya doirasidagi rasm |
| `products` | `image_url` | TEXT, bo'sh bo'lishi mumkin | Mahsulot rasmi |
| `products` | `unit` | TEXT: `kg` / `dona` / `l` | Narx yonidagi `so'm /kg` |
| `orders` | `address` | TEXT | Yetkazish manzili |
| `orders` | `phone` | TEXT | Mijoz telefoni |
| `orders` | `note` | TEXT, bo'sh bo'lishi mumkin | Izoh |

`cart_items` jadvali va `/api/cart` endpointlari frontendga **kerak emas**.

---

## 8. Tekshirish ro'yxati (backend tayyor bo'lganda)

- [ ] Hamma xatolar `{ "error": "..." }` ko'rinishida, 400 da `fields` bilan
- [ ] DELETE javoblari `204` va body bo'sh
- [ ] 401 (token muammosi) va 403 (rol yetmaydi) to'g'ri ajratilgan
- [ ] Javobda parol yoki hash yo'q
- [ ] Mehmon va customer yashirin mahsulotlarni ko'rmaydi, admin ko'radi
- [ ] Buyurtmada narx bazadan olinadi, stock kamayadi, hammasi bitta tranzaksiyada
- [ ] CORS yoqilgan
- [ ] Sinov uchun admin akkaunt bor

Tekshirish uchun `frontend/js/config.js` da `USE_MOCK = false` qiling va saytdan oddiy foydalanuvchi kabi foydalanib ko'ring: ro'yxatdan o'tish, savat, buyurtma, keyin admin panel.
