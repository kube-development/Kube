<div dir="rtl">

# 🧪 استراتژی تست، راستی‌آزمایی و اعتبارسنجی (<span dir="ltr">Test Strategy & V&V Plan</span>)

> **فاز مستندسازی:** فاز ۶ — راستی‌آزمایی، اعتبارسنجی و کیفیت (<span dir="ltr">Verification & Validation</span>)  
> **چارچوب کیفی:** تفکیک <span dir="ltr">Verification vs. Validation</span>، مدل <span dir="ltr">V</span> سطوح تست، <span dir="ltr">DoD</span> و <span dir="ltr">Mobile Design QA</span>

---

## ۱. چارچوب <span dir="ltr">Verification</span> در برابر <span dir="ltr">Validation</span>

| محور | پرسش کلیدی | روش اجرا در پروژه کیوب |
| :--- | :--- | :--- |
| **<span dir="ltr">Verification</span>** (راستی‌آزمایی) | *«آیا محصول را درست می‌سازیم؟»* | • **تست واحد (<span dir="ltr">Unit ↔ Detailed Design</span>):** تست `DocumentParserFactory` (`WaybillParser`, `VoucherParser`)، نرمال‌سازی ارقام فارسی و منطق سرویس‌ها<br>• **تست یکپارچه‌سازی (<span dir="ltr">Integration ↔ Architecture</span>):** تست زنجیره میان‌افزار `JWT/RBAC`، قرارداد API و Rollback تراکنش `SQLite`<br>• **بازبینی معماری و <span dir="ltr">UI QA</span>:** بررسی انطباق با معماری لایه‌ای بسته و چک‌لیست `Design QA` روی گوشی واقعی |
| **<span dir="ltr">Validation</span>** (اعتبارسنجی) | *«آیا محصول درستی می‌سازیم؟»* | • **تست پذیرش (<span dir="ltr">Acceptance ↔ Requirements</span>):** اجرای سناریوهای `Given / When / Then` استوری‌های `US-01` تا `US-06`<br>• **جلسه <span dir="ltr">Sprint Demo</span>:** دموی زنده سناریوهای واقعی لوازم خانگی با کارفرما (آقای علی ارشدی) و تایید انتقال به نسخه آلفا و سپس بتا |

---

## ۲. ماتریس موارد تست نسخه آلفا (<span dir="ltr">Alpha Test Matrix — Sprint 1</span>)

| شناسه | استوری / قابلیت | سناریوی تست و پیش‌شرط | نتیجه مورد انتظار (<span dir="ltr">Expected Result</span>) | وضعیت |
| :--- | :--- | :--- | :--- | :---: |
| **<span dir="ltr">TC-01</span>** | `US-01` (`F1`) | ورود مدیر (`admin`) و انباردار (`clerk`) با رمز معتبر در `/api/auth/login` | پاسخ `200 OK` همراه با `JWT` و نقش صحیح (`ADMIN` / `CLERK`) | ✅ (Backend) |
| **<span dir="ltr">TC-02</span>** | `US-01` (`F1`) | ارسال رمز اشتباه یا درخواست بدون توکن | `401 Unauthorized` برای رمز اشتباه یا توکن ناموجود/نامعتبر | ✅ (Backend) |
| **<span dir="ltr">TC-03</span>** | `US-01` (`F1`) | تلاش کاربر با نقش `CLERK` برای `POST/PUT/DELETE /api/products` | مسدودیت در `AuthorizeRoleMiddleware` و پاسخ **`403 Forbidden`** | ✅ (Backend) |
| **<span dir="ltr">TC-04</span>** | `US-02` (`F2`) | ثبت کالای لوازم خانگی با `color` و `category_id` توسط `ADMIN` | پاسخ `201 Created` و نمایش در لیست کاتالوگ | ✅ (Backend) |
| **<span dir="ltr">TC-05</span>** | `US-02` (`F2`) | ثبت کالای تکراری با `(brand, model, color)` یکسان | پاسخ **`409 Conflict`** | ✅ (Backend) |
| **<span dir="ltr">TC-06</span>** | `US-02` (`F2`) | تلاش برای حذف کالای دارای قلم `inventory_items` یا سابقه تراکنش | جلوگیری از حذف و پاسخ **`409 Conflict`** | ✅ (Backend) |
| **<span dir="ltr">TC-07</span>** | `US-03` (`F3`) | ثبت بارنامه ورود در `POST /api/inbound` با `tracking_code` و `serial_number` یکتا | پاسخ `201 Created`، وضعیت `IN_STOCK`، افزایش ۱ واحدی `stock_count` و ثبت لاگ `INBOUND` | ✅ (Backend) |
| **<span dir="ltr">TC-08</span>** | `US-03` (`F3`) | ثبت ورود با `tracking_code` تکراری یا `serial_number` تکراری | Rollback کامل، عدم تغییر موجودی و پاسخ **`409 Conflict`** با `duplicateField` | ✅ (Backend) |
| **<span dir="ltr">TC-09</span>** | `US-03` (`F3`) | ثبت ورود با `product_id` ناموجود | پاسخ `404 Not Found` | ✅ (Backend) |
| **<span dir="ltr">TC-10</span>** | `US-04` (`F4`) | ثبت حواله خروج در `POST /api/outbound` برای قلم `IN_STOCK` با کد منطبق | پاسخ `200 OK`، تغییر وضعیت به `DISPATCHED`، کاهش ۱ واحدی `stock_count` و ثبت لاگ `OUTBOUND` | ✅ (Backend) |
| **<span dir="ltr">TC-11</span>** | `US-04` (`F4`) | ارسال `tracking_code` و `serial_number` متعلق به دو کالای متفاوت در خروج | پاسخ **`400 Bad Request`** («عدم تطابق شماره سریال و کد رهگیری») بدون تغییر موجودی | ✅ (Backend) |
| **<span dir="ltr">TC-12</span>** | `US-04` (`F4`) | تلاش برای خروج مجدد قلم `DISPATCHED` یا کد ناموجود | به ترتیب **`409 Conflict`** (خروج قبلی) و **`404 Not Found`** (ناموجود) | ✅ (Backend) |
| **<span dir="ltr">TC-13</span>** | `US-05` | دریافت `GET /api/inventory` و `GET /api/transactions` با `search`، `type` و `page/limit` | پاسخ `200 OK` با شمارش دقیق `IN_STOCK` و متادیتای صفحه‌بندی | ✅ (Backend) |
| **<span dir="ltr">TC-14</span>** | `US-06` (`F5`) | اسکن تصویر نمونه بارنامه/حواله با `TesseractOcrAdapter` + `DocumentParserFactory` | استخراج در `Web Worker`، تبدیل ارقام فارسی به انگلیسی و نمایش در `Review Modal` بدون ارسال عکس به سرور | ⬜ |
| **<span dir="ltr">TC-15</span>** | `US-06` (`F5`) | رد مجوز دوربین یا تصویر تار/ناخوانا | پیام راهنما و بازگشت امن به فرم دستی بدون قفل شدن رابط کاربری | ⬜ |
| **<span dir="ltr">TC-16</span>** | `Design QA` | بررسی ریسپانسیو (`390px` و `1440px`)، تم روشن/تیره، `WCAG AA` و نبود `#000000` | عبور از تمام معیارهای دروازه ۳ و ۴ `Definition of Done` | ⬜ |

---

## ۳. مسیر تکمیل نسخه بتا (<span dir="ltr">v1.0-beta — Sprint 2</span>)

پس از تایید و دموی موفق تست‌های `TC-01` تا `TC-16` در نسخه آلفا، گزارش `Sprint 1 Demo` و `Retrospective` در [ceremonies-log.md](../03-scrum-and-sprints/sprint-01/ceremonies-log.md) ثبت شده و برای اسپرینت دوم (`US-07` تا `US-11`) تست‌های مدیریت کاربران، هشدار حداقل موجودی، خروجی اکسل، بایگانی تصویر و داشبورد تحلیلی به این ماتریس اضافه می‌شوند.

</div>
