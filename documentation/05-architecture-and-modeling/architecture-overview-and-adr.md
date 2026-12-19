<div dir="rtl">

# 🏗️ معماری سیستم، اصول <span dir="ltr">SOLID</span>، مغالطه‌های شبکه و تصمیمات معماری (<span dir="ltr">ADR</span>)

> **فاز مستندسازی:** فاز ۵ — معماری نرم‌افزار و مدل‌سازی (<span dir="ltr">MOSS & MOAS</span>)  
> **اسناد مرجع:** فایل‌های <span dir="ltr"><code>chapter3_part3</code></span> تا <span dir="ltr"><code>chapter3_part6</code></span> فصل سوم

---

## ۱. نگاشت فضاهای سه‌گانه مدل‌سازی (<span dir="ltr">MOPS / MOSS / MOAS</span>)

| فضای مدل‌سازی | نقش‌های اصلی | نمودارهای رسمی در پروژه کیوب |
| :--- | :--- | :--- |
| **<span dir="ltr">MOPS</span>** (مدل فضای مسئله) | کارفرما، تحلیل‌گر، <span dir="ltr">PO</span> | `Use Case Diagrams` (`part1`) و `Activity Diagrams with Swimlanes` (`part2`) |
| **<span dir="ltr">MOSS</span>** (مدل فضای راه‌حل) | طراح فنی، برنامه‌نویس | `Class Diagrams` (`part3`)، `Sequence Diagrams` (`part4`) و `State Machine` فرم‌ها |
| **<span dir="ltr">MOAS</span>** (مدل فضای معماری) | معمار نرم‌افزار، مدیر پروژه و کیفیت | `Component Diagrams` (`part5`)، `Deployment Diagrams` (`part6`) و همین سند |

---

## ۲. معماری لایه‌ای بسته (<span dir="ltr">Closed Layered Architecture</span>)

مطابق استاندارد معماری لایه‌ای بسته و [chapter3_part5_component.pdf](./pdfs/chapter3_part5_component.pdf)، سامانه کیوب لایه‌بندی دقیق دارد؛ یعنی هر لایه منحصراً با لایه بلافصل زیرین خود ارتباط برقرار می‌کند و **دور زدن لایه‌ها اکیداً ممنوع است**:

1. **لایه نمایش (<span dir="ltr">Presentation Layer — Closed</span>):**
   - سمت کلاینت: اپلیکیشن وب <span dir="ltr">Mobile-First PWA</span> (`frontend/`) شامل رابط کاربری، مدیریت وضعیت و سرویس لبه `OCR`.
   - دروازه سرور: مسیرهای `Express` (`backend/routes/`) که فقط درخواست را به زنجیره میان‌افزار و کنترلر هدایت می‌کنند.
2. **لایه کنترلر و امنیت (<span dir="ltr">Controller & Middleware Chain — Closed</span>):**
   - `middlewares/`: زنجیره بررسی توکن `JWT`، نقش `RBAC` و مدیریت متمرکز خطا.
   - `controllers/`: استخراج پارامترهای HTTP، اعتبارسنجی ورودی و برگرداندن کد وضعیت استاندارد (`200, 201, 400, 401, 403, 404, 409`).
3. **لایه منطق کسب‌وکار (<span dir="ltr">Service Layer — Closed</span>):**
   - `services/`: قوانین دامنه (یکتایی دو کد، تطبیق کدهای خروج، منع حذف کالای دارای موجودی/تراکنش، قوانین موجودی غیرمنفی) و هماهنگی تراکنش‌ها.
4. **لایه ماندگاری (<span dir="ltr">Persistence / Repository Layer — Closed</span>):**
   - `repositories/`: کوئری‌های پارامتریزه `SQL` و مدیریت اتمیک `BEGIN / COMMIT / ROLLBACK`.
5. **لایه پایگاه‌داده (<span dir="ltr">Database Layer</span>):**
   - فایل محلی `SQLite` (`kube.db`) با فعال‌سازی `PRAGMA foreign_keys = ON` و `PRAGMA journal_mode = WAL`.

> **قاعده حیاتی معماری:** لایه نمایش (`frontend/` یا `routes/` و `controllers/`) هرگز مستقیماً کوئری SQL اجرا نمی‌کند یا به `repositories/` متصل نمی‌شود.

---

## ۳. نگاشت اصول <span dir="ltr">SOLID</span> و الگوهای طراحی (<span dir="ltr">GoF</span>)

| اصل / الگو | بخش پیاده‌سازی در کیوب | دلیل مهندسی |
| :--- | :--- | :--- |
| **<span dir="ltr">SRP</span>** (تک‌مسئولیتی) | تفکیک `Controller`، `Service`، `Repository` | تغییر فرمت HTTP، قوانین کسب‌وکار یا ساختار SQL هرکدام دلیل مجزایی برای تغییر کلاس دارند |
| **<span dir="ltr">OCP</span> + <span dir="ltr">Chain of Responsibility</span>** | زنجیره میان‌افزار `VerifyJwtMiddleware` → `AuthorizeRoleMiddleware` → `errorHandler` | افزودن بررسی‌های امنیتی یا نقش‌های جدید بدون دستکاری کد کنترلرها انجام می‌شود |
| **<span dir="ltr">DIP</span> + <span dir="ltr">Adapter</span>** | اینترفیس `IOcrEngine` و کلاس `TesseractOcrAdapter` به عنوان لایه عایق (`Anti-Corruption Layer`) | ماژول `OcrService` به انتزاع وابسته است و نه کتابخانه `Tesseract.js`؛ در آینده می‌توان موتور OCR را بدون تغییر منطق جایگزین کرد |
| **<span dir="ltr">Factory Method</span>** | `DocumentParserFactory.createParser(type)` → `WaybillParser` / `VoucherParser` | حذف شرط‌های `if/else` پراکنده در پارس بارنامه و حواله و قابلیت افزودن اسناد جدید در نسخه بتا |
| **<span dir="ltr">ISP</span> و <span dir="ltr">LSP</span>** | جداسازی اینترفیس‌های `IAuthAPI`, `ICatalogAPI`, `IInboundAPI`, `IOutboundAPI`, `IOcrScanner` | هیچ کلاینت یا کامپوننتی به متدهای غیرمرتبط با نقش خود وابسته نمی‌شود |

---

## ۴. تحلیل ۷ مغالطه شبکه (<span dir="ltr">Fallacies of Distributed Computing</span>)

| مغالطه شبکه | ریسک در محیط انبار لوازم خانگی | راهکار معماری در کیوب (منطبق با فصل ۳ بخش ۶) |
| :--- | :--- | :--- |
| **۱. شبکه قابل اعتماد است** | افت وای‌فای در راهروهای فلزی حین ثبت ورود یا خروج | استقرار یکجای سرور و `SQLite` + تراکنش اتمیک (`ROLLBACK` در خطا؛ هیچ داده نیمه‌کاره‌ای ثبت نمی‌شود) |
| **۲. تأخیر صفر است** ($T_{\text{remote}} > T_{\text{local}}$) | کندی شدید در آپلود عکس چندمگابایتی برای OCR ابری یا سروری | پردازش تصویر در لبه (`Tesseract.js WASM Web Worker` روی گوشی) و ارسال صرفاً `JSON` متنی سبک |
| **۳. پهنای باند بی‌نهایت است** | اشغال پهنای باند وای‌فای انبار توسط تصاویر خام بارنامه | حذف کامل انتقال تصویر در اسکن نسخه آلفا (و فشرده‌سازی/کنترل سایز تا ۵ مگابایت در آرشیو بتا `US-10`) |
| **۴. شبکه امن است** | دسترسی کلاینت مخرب یا انباردار به اندپوینت کاتالوگ مدیر | اعتبارسنجی اجباری `JWT + RBAC` سمت سرور در زنجیره میان‌افزار + هش رمز با `bcryptjs` و توصیه `HTTPS` |
| **۵. توپولوژی تغییر نمی‌کند** | تغییر آدرس IP داخلی سرور محلی بین موبایل‌ها و میز دفتر | استفاده از تنظیمات متمرکز محیطی (`.env` / `VITE_API_BASE_URL`) بدون آدرس‌دهی هاردکدشده در کامپوننت‌ها |
| **۶. هزینه انتقال صفر است** | سربار سریال‌سازی و درخواست‌های پیاپی بدون صفحه‌بندی | صفحه‌بندی سمت سرور (`page`, `limit`) در موجودی و تاریخچه (`US-05`) |
| **۷. شبکه همگن است** | تنوع گوشی‌های اندروید/iOS انبارداران و لپ‌تاپ مدیر | طراحی `PWA / Web` استاندارد با `MediaDevices API` و `CORS` تنظیم‌شده |

---

## ۵. ثبت تصمیمات معماری (<span dir="ltr">Architecture Decision Records — ADR</span>)

* **<span dir="ltr">ADR-01</span> — سبک معماری <span dir="ltr">Closed Layered Monolith</span> + <span dir="ltr">SQLite WAL</span>:** برای تیم دونفره و استقرار محلی/سبک در انبار، سبک لایه‌ای بسته بالاترین سادگی و کمترین هزینه عملیاتی را با قابلیت تست و نگهداری بالا ترکیب می‌کند؛ فعال‌سازی `WAL` قفل‌شدگی هم‌زمان خواندن/نوشتن را به حداقل می‌رساند.
* **<span dir="ltr">ADR-02</span> — اجرای <span dir="ltr">Tesseract.js</span> در سمت کلاینت (<span dir="ltr">Web Worker</span>):** برخلاف ایده‌های اولیه سروری، مطابق `chapter3_part6_deployment.pdf` موتور `Tesseract.js` کاملاً در مرورگر موبایل اجرا می‌شود تا تاخیر شبکه و هزینه سرور صفر شود.
* **<span dir="ltr">ADR-03</span> — ثبت هم‌زمان دو شناسه یکتا:** هر قلم فیزیکی هم `tracking_code` یکتا و هم `serial_number` یکتا دارد و در خروج هر دو تطبیق داده می‌شوند تا خطای خروج اشتباه کالاهای مشابه به صفر برسد.
* **<span dir="ltr">ADR-04</span> — پوشش کامل `US-05` در کنار `F1`–`F5`:** اندپوینت‌های جستجو و صفحه‌بندی موجودی و تاریخچه (`GET /api/inventory` و `GET /api/transactions`) با همان الگوی `Route → Controller → Service → Repository` در نسخه آلفا پیاده‌سازی می‌شوند.

</div>
