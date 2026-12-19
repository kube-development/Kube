<div dir="rtl">

# 📜 قرارداد یکپارچه پایگاه داده، <span dir="ltr">API</span> و ماژول <span dir="ltr">OCR</span> (<span dir="ltr">DB & API Contract</span>)

> **فاز مستندسازی:** فاز ۵ — قرارداد فنی مرجع برای پیاده‌سازی <span dir="ltr">Backend</span> و <span dir="ltr">Frontend</span>  
> **منبع حقیقت:** تطبیق‌شده با اسناد <span dir="ltr"><code>chapter3_part3_class.pdf</code></span>، <span dir="ltr"><code>chapter3_part4_sequence.pdf</code></span>، <span dir="ltr"><code>chapter3_part6_deployment.pdf</code></span>، <span dir="ltr"><code>sprint-1-backlog.md</code></span> و <span dir="ltr"><code>US-05</code></span>

---

## ۱. یکدست‌سازی نام‌گذاری بین اسناد فصل سوم (رفع ابهام پیاده‌سازی)

برای جلوگیری از هرگونه اختلاف هنگام کدنویسی، قرارداد نهایی به شکل زیر تثبیت شده است:
1. **پیشوند <span dir="ltr">API</span>:** تمام مسیرهای بک‌اند با پیشوند `/api` ارائه می‌شوند (مطابق جدول جمع‌بندی بخش ۷ در `chapter3_part4_sequence.pdf`): `/api/auth/login`، `/api/products`، `/api/inbound`، `/api/outbound`، `/api/inventory` و `/api/transactions`.
2. **جداول پایگاه داده:** جداول اصلی شامل `users`، `categories`، `products`، `inbound_waybills`، `outbound_vouchers`، `inventory_items` و `transactions` هستند (پوشش‌دهنده مدل کلاس `part3`، مدل استقرار `part6` و تسک‌های `sprint-1-backlog.md`).
3. **نقش‌ها و وضعیت‌ها:** نقش‌های استاندارد برابر با `ADMIN` و `CLERK` و وضعیت اقلام برابر با `IN_STOCK` و `DISPATCHED` است.

---

## ۲. اسکیمای پایگاه داده (<span dir="ltr">SQLite — kube.db</span>)

تنظیمات الزامی هنگام اتصال در `backend/db/database.js`:
* `PRAGMA foreign_keys = ON;`
* `PRAGMA journal_mode = WAL;`

### جدول ۱: `users` (کاربران و سطوح دسترسی)
| ستون | نوع و محدودیت | توضیح |
| :--- | :--- | :--- |
| `id` | `INTEGER PRIMARY KEY AUTOINCREMENT` | شناسه یکتای کاربر |
| `username` | `TEXT UNIQUE NOT NULL` | نام کاربری |
| `password_hash` | `TEXT NOT NULL` | هش `bcryptjs` رمز عبور |
| `full_name` | `TEXT NOT NULL` | نام و نام خانوادگی |
| `role` | `TEXT NOT NULL CHECK(role IN ('ADMIN', 'CLERK')) DEFAULT 'CLERK'` | نقش `RBAC` |
| `is_active` | `INTEGER NOT NULL DEFAULT 1` | وضعیت فعال بودن حساب (`1` فعال، `0` غیرفعال) |
| `created_at` | `DATETIME DEFAULT CURRENT_TIMESTAMP` | زمان ایجاد |

* **سید اولیه (<span dir="ltr">Seed</span>):** در صورت خالی بودن، دو حساب پیش‌فرض برای تست و دمو ساخته می‌شوند:
  - مدیر (`ADMIN`): `admin` / `admin123` (علی ارشدی)
  - انباردار (`CLERK`): `clerk` / `clerk123` (اپراتور انبار — جهت تست و دموی واقعی محدودیت `403`)

### جدول ۲: `categories` (دسته‌بندی لوازم خانگی)
| ستون | نوع و محدودیت | توضیح |
| :--- | :--- | :--- |
| `id` | `INTEGER PRIMARY KEY AUTOINCREMENT` | شناسه دسته |
| `title` | `TEXT UNIQUE NOT NULL` | عنوان دسته (مثلاً یخچال و فریزر، ماشین لباسشویی، اجاق گاز، جاروبرقی، تلویزیون، کولر گازی) |

### جدول ۳: `products` (کاتالوگ کالاها)
| ستون | نوع و محدودیت | توضیح |
| :--- | :--- | :--- |
| `id` | `INTEGER PRIMARY KEY AUTOINCREMENT` | شناسه کالا |
| `category_id` | `INTEGER NOT NULL REFERENCES categories(id)` | کلید خارجی به دسته‌بندی |
| `name` | `TEXT NOT NULL` | نام کالا (مثلاً یخچال سایدبای‌ساید) |
| `brand` | `TEXT NOT NULL` | برند (مثلاً اسنوا، پاکشوما، ال‌جی) |
| `model` | `TEXT NOT NULL` | مدل (مثلاً `SN8-2026`) |
| `color` | `TEXT NOT NULL` | رنگ (مثلاً نقره‌ای تیتانیوم، سفید) |
| `specs_json` | `TEXT NOT NULL DEFAULT '{}'` | مشخصات فنی در قالب JSON |
| `stock_count` | `INTEGER NOT NULL DEFAULT 0 CHECK(stock_count >= 0)` | موجودی محاسبه‌شده فعلی (هرگز منفی نمی‌شود) |
| `created_at` | `DATETIME DEFAULT CURRENT_TIMESTAMP` | زمان ثبت |

* **محدودیت یکتایی مدل:** `UNIQUE(brand, model, color)` برای جلوگیری از ثبت تکراری و صدور خطای `409 Conflict`.

### جدول ۴ و ۵: `inbound_waybills` (بارنامه‌ها) و `outbound_vouchers` (حواله‌ها)
* **`inbound_waybills`:** `(id PK, waybill_number TEXT NOT NULL, supplier_name TEXT DEFAULT '', received_at DATETIME DEFAULT CURRENT_TIMESTAMP)`
* **`outbound_vouchers`:** `(id PK, voucher_number TEXT NOT NULL, recipient_name TEXT DEFAULT '', dispatched_at DATETIME DEFAULT CURRENT_TIMESTAMP)`

### جدول ۶: `inventory_items` (اقلام فیزیکی با دو کد یکتا)
| ستون | نوع و محدودیت | توضیح |
| :--- | :--- | :--- |
| `id` | `INTEGER PRIMARY KEY AUTOINCREMENT` | شناسه قلم فیزیکی |
| `product_id` | `INTEGER NOT NULL REFERENCES products(id)` | نوع کالای کاتالوگ |
| `waybill_id` | `INTEGER NOT NULL REFERENCES inbound_waybills(id)` | بارنامه ورودی (Composition) |
| `voucher_id` | `INTEGER NULL REFERENCES outbound_vouchers(id)` | حواله خروجی (پس از خروج پر می‌شود) |
| `tracking_code` | `TEXT UNIQUE NOT NULL` | **کد رهگیری یکتا** |
| `serial_number` | `TEXT UNIQUE NOT NULL` | **شماره سریال یکتا** |
| `status` | `TEXT NOT NULL DEFAULT 'IN_STOCK' CHECK(status IN ('IN_STOCK', 'DISPATCHED'))` | وضعیت فعلی قلم |
| `created_at` | `DATETIME DEFAULT CURRENT_TIMESTAMP` | زمان ورود به انبار |

### جدول ۷: `transactions` (لاگ تاریخچه ورود و خروج)
| ستون | نوع و محدودیت | توضیح |
| :--- | :--- | :--- |
| `id` | `INTEGER PRIMARY KEY AUTOINCREMENT` | شناسه تراکنش |
| `type` | `TEXT NOT NULL CHECK(type IN ('INBOUND', 'OUTBOUND'))` | نوع عملیات |
| `item_id` | `INTEGER NOT NULL REFERENCES inventory_items(id)` | ارجاع به قلم فیزیکی |
| `product_id` | `INTEGER NOT NULL REFERENCES products(id)` | ارجاع به کاتالوگ کالا |
| `user_id` | `INTEGER NOT NULL REFERENCES users(id)` | کاربر ثبت‌کننده |
| `document_ref` | `TEXT NOT NULL` | شماره بارنامه یا شماره حواله |
| `tracking_code` | `TEXT NOT NULL` | کد رهگیری در لحظه ثبت |
| `serial_number` | `TEXT NOT NULL` | شماره سریال در لحظه ثبت |
| `created_at` | `DATETIME DEFAULT CURRENT_TIMESTAMP` | تاریخ و ساعت دقیق ثبت |

---

## ۳. قرارداد اندپوینت‌های <span dir="ltr">REST API</span>

تمامی پاسخ‌های خطا ساختار یکنواخت `{ "error": "پیام واضح فارسی", "code": "...", ... }` دارند.

| قابلیت | متد و مسیر | دسترسی (`RBAC`) | بدنه درخواست / پارامترها | پاسخ موفق | کدهای خطا |
| :--- | :--- | :--- | :--- | :--- | :--- |
| سلامت سرور | `GET /api/health` | عمومی | — | `200 { status: 'ok', message }` | — |
| ورود | `POST /api/auth/login` | عمومی | `{ username, password }` | `200 { message, token, user: { id, username, full_name, role } }` | `400` نقص فیلد، `401` نامعتبر/غیرفعال |
| خروج | `POST /api/auth/logout` | `ADMIN, CLERK` | Header: `Bearer JWT` | `200 { message }` | `401` |
| دسته‌بندی‌ها | `GET /api/categories` | `ADMIN, CLERK` | — | `200 Category[]` | `401` |
| لیست کاتالوگ | `GET /api/products` | `ADMIN, CLERK` | `?search=&categoryId=` | `200 Product[]` (شامل نام دسته و `stock_count`) | `401` |
| ثبت کالا | `POST /api/products` | **`ADMIN` فقط** | `{ name, brand, model, color, category_id, specs_json? }` | `201 { id, ..., message }` | `400`, `401`, `403`, `404` دسته نامعتبر, `409` مدل تکراری |
| ویرایش کالا | `PUT /api/products/:id` | **`ADMIN` فقط** | `{ name, brand, model, color, category_id, specs_json? }` | `200 { product, message }` | `400`, `401`, `403`, `404`, `409` |
| حذف کالا | `DELETE /api/products/:id` | **`ADMIN` فقط** | `:id` | `200 { message }` | `401`, `403`, `404`, `409` دارای موجودی یا سابقه تراکنش |
| ثبت بارنامه (ورود) | `POST /api/inbound` | `ADMIN, CLERK` | `{ waybill_number, supplier_name?, product_id, tracking_code, serial_number }` | `201 { message, receipt: { transaction_id, waybill_number, item_id, tracking_code, serial_number, stock_count } }` | `400` نقص فیلد، `404` کالا ناموجود، `409 { duplicateField }` |
| ثبت حواله (خروج) | `POST /api/outbound` | `ADMIN, CLERK` | `{ voucher_number, recipient_name?, tracking_code?, serial_number? }` *(حداقل یکی از دو کد الزامی)* | `200 { message, voucher: { transaction_id, voucher_number, item_id, tracking_code, serial_number, stock_count } }` | `400` نقص یا عدم تطابق دو کد، `404` قلم یافت نشد، `409` قبلاً خارج شده |
| موجودی لحظه‌ای | `GET /api/inventory` | `ADMIN, CLERK` | `?search=&categoryId=&page=1&limit=20` | `200 { data: ProductInventory[], pagination }` | `401` |
| اقلام فیزیکی | `GET /api/inventory/items` | `ADMIN, CLERK` | `?search=&status=IN_STOCK\|DISPATCHED&page=1&limit=20` | `200 { data: InventoryItem[], pagination }` | `401` |
| تاریخچه تراکنش | `GET /api/transactions` | `ADMIN, CLERK` | `?search=&type=INBOUND\|OUTBOUND&page=1&limit=20` | `200 { data: TransactionLog[], pagination }` | `401` |

---

## ۴. قرارداد ماژول <span dir="ltr">OCR</span> سمت کلاینت (<span dir="ltr">Edge Processing Contract</span>)

* **مسیر پیاده‌سازی در فرانت‌اند:** `frontend/src/services/ocr/`
* **کلاس‌ها و رابط‌ها (مطابق [chapter3_part3_class.pdf](./pdfs/chapter3_part3_class.pdf) شکل ۵):**
  - `IOcrEngine`: `extractText(imageBlob: Blob): Promise<{ rawText: string; confidence: number }>`
  - `TesseractOcrAdapter`: پیاده‌سازی `IOcrEngine` با اجرای ایزوله در `Web Worker` (`tesseract.js` با زبان `fas+eng` و تبدیل خودکار ارقام فارسی/عربی `۰-۹` / `٠-٩` به انگلیسی `0-9`).
  - `DocumentParserFactory.createParser('INBOUND' | 'OUTBOUND')`: بازگرداندن `WaybillParser` یا `VoucherParser` با متد `parse(rawText)` که خروجی پیشنهادی `{ documentNumber, trackingCode, serialNumber, rawText, confidence }` را صرفاً به `OCR Review Modal` تحویل می‌دهد.

</div>
