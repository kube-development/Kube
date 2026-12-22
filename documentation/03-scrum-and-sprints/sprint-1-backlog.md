<div dir="rtl">

# 📌 بک‌لاگ و تفکیک تسک‌های اسپرینت اول (<span dir="ltr">Sprint 1 Backlog — Alpha</span>)

> **هدف اسپرینت (<span dir="ltr">Sprint Goal</span>):** راه‌اندازی هسته عملیاتی انبارداری کیوب با معماری لایه‌ای بسته (احراز هویت <span dir="ltr">JWT/RBAC</span>، کاتالوگ لوازم خانگی، ورود و خروج با دو کد یکتا، موجودی لحظه‌ای و پیش‌نیاز اسکن <span dir="ltr">OCR</span> با تایید دستی).  
> **ظرفیت هدف (<span dir="ltr">Target Velocity</span>):** ۲۸ امتیاز (<span dir="ltr">Story Points</span>)  
> **تیم:** اشکان ارشدی (<span dir="ltr">PO / Backend</span>) — پویا دهقانی (<span dir="ltr">SM / Frontend</span>)  
> **معیار اتمام:** تحقق کامل ۵ دروازه <span dir="ltr">[Definition of Done](./definition-of-done.md)</span>  
> **اسناد تفصیلی اسپرینت ۱:** [برنامه‌ریزی و معیارهای پذیرش](./sprint-01/sprint-planning.md) · [بورد ۵ ستونه و Velocity](./sprint-01/scrum-board-and-velocity.md) · [گزارش مراسم اسکرام](./sprint-01/ceremonies-log.md)

---

## ۱. استوری‌های منتخب اسپرینت ۱ (<span dir="ltr">v1.0-alpha</span>)

| کد | نگاشت فصل ۳ | عنوان استوری | امتیاز | مسئول اصلی | وضعیت فعلی |
| :--- | :---: | :--- | :---: | :--- | :--- |
| **<span dir="ltr">US-01</span>** | <span dir="ltr"><code>F1</code></span> | احراز هویت <span dir="ltr">JWT</span> و کنترل دسترسی <span dir="ltr">RBAC</span> | ۳ | اشکان / پویا | <span dir="ltr">In Progress (Backend Ready)</span> |
| **<span dir="ltr">US-02</span>** | <span dir="ltr"><code>F2</code></span> | مدیریت کاتالوگ لوازم خانگی (<span dir="ltr">CRUD</span>) | ۵ | اشکان / پویا | <span dir="ltr">In Progress (Backend Ready)</span> |
| **<span dir="ltr">US-03</span>** | <span dir="ltr"><code>F3</code></span> | ثبت بارنامه و ورود کالا با دو کد یکتا | ۵ | اشکان / پویا | <span dir="ltr">In Progress (Backend Ready)</span> |
| **<span dir="ltr">US-04</span>** | <span dir="ltr"><code>F4</code></span> | ثبت حواله و خروج کالا با تطبیق کدها | ۵ | اشکان / پویا | <span dir="ltr">In Progress (Backend Ready)</span> |
| **<span dir="ltr">US-05</span>** | تکمیلی آلفا | موجودی لحظه‌ای، جستجو و صفحه‌بندی | ۵ | اشکان / پویا | <span dir="ltr">In Progress (Backend Ready)</span> |
| **<span dir="ltr">US-06</span>** | <span dir="ltr"><code>F5</code></span> | اسکن موبایلی و استخراج متن <span dir="ltr">OCR</span> با تایید دستی | ۵ | پویا / اشکان | <span dir="ltr">Sprint Backlog</span> |

---

## ۲. تفکیک تسک‌های فنی (<span dir="ltr">Technical Tasks</span>)

### الف) بک‌اند (مسئول: اشکان)
- [x] راه‌اندازی اسکلت `Express.js` با معماری لایه‌ای بسته (`routes`, `controllers`, `services`, `repositories`, `middlewares`) و پیکربندی `.env`
- [x] راه‌اندازی پایگاه‌داده `SQLite` در حالت `WAL` با فعال‌سازی `PRAGMA foreign_keys = ON` و جداول فصل ۳ (`users`, `categories`, `products`, `inbound_waybills`, `outbound_vouchers`, `inventory_items`, `transactions`) + سید اولیه مدیر (`admin`) و انباردار نمونه (`clerk`)
- [x] پیاده‌سازی زنجیره میان‌افزارها با الگوی `Chain of Responsibility` (`VerifyJwtMiddleware` → `AuthorizeRoleMiddleware` → `errorHandler`)
- [x] پیاده‌سازی کامل کاتالوگ کالا با `color` و `specs_json`، کنترل انحصاری `ADMIN` (`403`) و منع حذف کالای دارای موجودی/سابقه (`409`)
- [x] پیاده‌سازی تراکنش‌های اتمیک `POST /api/inbound` و `POST /api/outbound` با تضمین یکتایی هم‌زمان `tracking_code` و `serial_number` (`409`) و تطبیق آن‌ها در خروج (`400`/`404`/`409`)
- [x] پیاده‌سازی اندپوینت‌های `GET /api/inventory` و `GET /api/transactions` با جستجو، فیلتر نوع و صفحه‌بندی (`US-05`)
- [x] نگارش و اجرای تست‌های یکپارچه‌سازی خودکار تمام سناریوها (`200, 201, 400, 401, 403, 404, 409` و Rollback تراکنش)

### ب) فرانت‌اند (مسئول: پویا)
- [ ] راه‌اندازی ساختار <span dir="ltr">Mobile-First RTL</span> با توکن‌های طراحی [foundations-and-tokens.md](../04-ui-ux-and-design-system/design-system-wiki/foundations-and-tokens.md)، گرید ۸ نقطه‌ای، تم روشن/تیره و فونت‌های `Vazirmatn` و `JetBrains Mono`
- [ ] پیاده‌سازی لایه ارتباطی API و مدیریت نشست مبتنی بر نقش (`ADMIN` vs `CLERK`) با رعایت ماشین وضعیت فرم‌ها (`Displaying → Entering → Locked → Submitting → Corrupt/Refreshed`)
- [ ] پیاده‌سازی صفحه ورود، ناوبری دسترس انگشت شست (`Thumb Zone`)، صفحات کاتالوگ (محدود به مدیر)، ثبت بارنامه ورود و ثبت حواله خروج
- [ ] پیاده‌سازی صفحه موجودی لحظه‌ای، جستجوی چندگانه، فیلتر و صفحه‌بندی (`US-05`) با داده‌های واقعی لوازم خانگی (بدون `Lorem Ipsum`)
- [ ] پیاده‌سازی اسکن دوربین (`MediaDevices API`) و پردازش لبه `Tesseract.js` درون `Web Worker (WASM)` با الگوی `Adapter` (`TesseractOcrAdapter`) و `Factory Method` (`DocumentParserFactory`) + پنجره بازبینی و تایید دستی
- [ ] اجرای <span dir="ltr">Design QA</span> روی صفحه موبایل (`390px`) و دسکتاپ (`1440px`) در هر دو تم

</div>
