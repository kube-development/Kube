<div dir="rtl">

# 🎭 کاتالوگ بازیگران و مشخصات موارد کاربرد (<span dir="ltr">Actors Catalog & Use Case Specifications</span>)

> **فاز مستندسازی:** فاز ۲ — نیازمندی‌ها و مدل‌سازی فضای مسئله (<span dir="ltr">MOPS</span>)  
> **استاندارد نگارش:** قالب ۷ بخشی مستندسازی بازیگر، قالب ۱۷ بخشی مورد کاربرد در <span dir="ltr">UML</span> و سند رسمی [chapter3_part1_usecases.pdf](../05-architecture-and-modeling/pdfs/chapter3_part1_usecases.pdf)

---

## ۱. کاتالوگ بازیگران سامانه (<span dir="ltr">Actor Catalog — A01 to A08</span>)

مطابق استاندارد مدل‌سازی <span dir="ltr">UML</span>، بازیگران انتزاعی با *حروف کج (Italics)* نمایش داده می‌شوند و شناسه‌های استاندارد `A01` تا `A08` (مطابق فصل ۳) برای تفکیک از کلاس‌ها به کار رفته‌اند:

| شناسه | نام و استریوتایپ (<span dir="ltr">Type & Stereotype</span>) | شرح (<span dir="ltr">Description</span>) | روابط (<span dir="ltr">Relationships</span>) | مشخصات رابط (<span dir="ltr">Interface Specs</span>) |
| :--- | :--- | :--- | :--- | :--- |
| ***<span dir="ltr">A01</span>*** | *کاربر سامانه* (`«Abstract» Primary / Direct`) | نقش پایه انتزاعی برای باز کردن صفحه ورود و احراز هویت در سامانه | تعمیم‌دهنده (Generalization) برای ***`A02`*** | `UI01-Login` |
| ***<span dir="ltr">A02</span>*** | *کاربر احراز هویت شده* (`«Abstract» Primary / Direct`) | هر کاربری که با `JWT` معتبر وارد شده است (عملیات مشترک ورود/خروج کالا، مشاهده موجودی و اسکن) | ارث‌بری از ***`A01`***؛ تعمیم‌دهنده `A03` و `A04` | `UI02-Dashboard`, `UI04-Inbound`, `UI05-Outbound`, `UI06-InventoryLogs` |
| **<span dir="ltr">A03</span>** | **مدیر انبار (`Admin / Manager`)** (`«Concrete» Primary / Direct`) | صاحب/مدیر انبار با دسترسی کامل به کاتالوگ پایه (`CRUD`) و عملیات انبار | ارث‌بری از ***`A02`*** | تمام رابط‌های `A02` + `UI03-CatalogAdmin` |
| **<span dir="ltr">A04</span>** | **انباردار (`Clerk / Operator`)** (`«Concrete» Primary / Direct`) | اپراتور میدانی در انبار؛ ثبت بارنامه و حواله با گوشی و اسکنر (فاقد دسترسی تغییر کاتالوگ) | ارث‌بری از ***`A02`*** | رابط‌های `A02` + `UI07-ScanReviewModal` (مسدودیت `403` در `UI03`) |
| **<span dir="ltr">A05</span>** | تامین‌کننده / باربری (`Secondary / Indirect`) | منشأ تحویل کالای فیزیکی و برگه بارنامه کاغذی (کاربر مستقیم نرم‌افزار نیست) | تعامل غیرمستقیم با `UC-03` | رابط فیزیکی (بارنامه کاغذی) |
| **<span dir="ltr">A06</span>** | خریدار / تحویل‌گیرنده (`Secondary / Indirect`) | ارائه‌دهنده حواله فروش و تحویل‌گیرنده کالا (کاربر مستقیم نرم‌افزار نیست) | تعامل غیرمستقیم با `UC-04` | رابط فیزیکی (حواله فروش) |
| **<span dir="ltr">A07</span>** | دوربین موبایل (`«External Device» Secondary`) | سخت‌افزار تصویربرداری گوشی برای عکس‌برداری از بارنامه/حواله و کارتن کالا | متصل به `UC-05.1` و `UC-05.4` | `MediaDevices Web API` |
| **<span dir="ltr">A08</span>** | موتور `Tesseract.js` (`«External System» Secondary`) | کتابخانه پردازش تصویر و `OCR` سمت کلاینت (`Web Worker WASM`) | متصل به `UC-05.2` | `IOcrEngine` (`TesseractOcrAdapter`) |

*(تاریخچه و مرجع کلیه بازیگران: نویسنده تیم کیوب، نسخه `1.0` اسپرینت ۱، برگرفته از مصاحبه ۱۰ آذر ۱۴۰۵ و فصل ۳ بخش ۱).*

---

## ۲. فهرست موارد کاربرد (<span dir="ltr">Use Cases</span>) و نگاشت به فصل ۳

| شناسه مورد کاربرد | عنوان | قابلیت متناظر | مرجع نمودار و جدول رسمی |
| :--- | :--- | :---: | :--- |
| **`UC-01`** | ورود به سامانه و کنترل دسترسی (`Login & RBAC`) و خروج (`UC-01.4`) | `F1` (`US-01`) | [chapter3_part1_usecases.pdf](../05-architecture-and-modeling/pdfs/chapter3_part1_usecases.pdf) (شکل ۲) |
| **`UC-02`** | مدیریت کاتالوگ لوازم خانگی (`UC-02.1` تا `UC-02.7`) | `F2` (`US-02`) | [chapter3_part1_usecases.pdf](../05-architecture-and-modeling/pdfs/chapter3_part1_usecases.pdf) (شکل ۳) |
| **`UC-03`** | ثبت بارنامه و ورود کالا با دو کد یکتا (`UC-03.1` تا `UC-03.4`) | `F3` (`US-03`) | [chapter3_part1_usecases.pdf](../05-architecture-and-modeling/pdfs/chapter3_part1_usecases.pdf) (شکل ۴) |
| **`UC-04`** | ثبت حواله و خروج کالا با تطبیق کدها (`UC-04.1` تا `UC-04.4`) | `F4` (`US-04`) | [chapter3_part1_usecases.pdf](../05-architecture-and-modeling/pdfs/chapter3_part1_usecases.pdf) (شکل ۵) |
| **`UC-05`** | اسکن موبایلی و استخراج متن `OCR` با تایید دستی (`UC-05.1` تا `UC-05.5`) | `F5` (`US-06`) | [chapter3_part1_usecases.pdf](../05-architecture-and-modeling/pdfs/chapter3_part1_usecases.pdf) (شکل ۶) |
| **`UC-06`** | مشاهده موجودی لحظه‌ای، جستجو، فیلتر و صفحه‌بندی | تکمیلی آلفا (`US-05`) | مشخصات کامل ۱۷ بخشی در بخش ۳ همین سند |

---

## ۳. مشخصات کامل مورد کاربرد تکمیلی آلفا (`UC-06` — قالب استاندارد ۱۷ بخشی)

* **۱. شناسه (<span dir="ltr">Use Case Thumbnail</span>):** `UC-06 v1.0 — مشاهده موجودی لحظه‌ای، جستجو و صفحه‌بندی`
* **۲. شرح (<span dir="ltr">Description</span>):** امکان مشاهده تعداد موجودی زنده هر مدل کالای لوازم خانگی (فقط اقلام `IN_STOCK`)، مشاهده اقلام فیزیکی با دو کد یکتا و مرور تاریخچه تراکنش‌های ورود/خروج با جستجو، فیلتر و صفحه‌بندی.
* **۳. استریوتایپ و بسته (<span dir="ltr">Stereotype & Package</span>):** `«Core / Query»` — بسته `Inventory & Reporting (MOPS)`
* **۴. بازیگران (<span dir="ltr">Actors</span>):** ***`A02: کاربر احراز هویت شده`*** (`A03: مدیر انبار` و `A04: انباردار`)
* **۵. پیش‌شرط‌ها (<span dir="ltr">Preconditions</span>):** کاربر از طریق `UC-01` وارد شده و دارای توکن `JWT` معتبر است.
* **۶. پس‌شرط‌ها (<span dir="ltr">Postconditions</span>):** لیست به‌روز موجودی یا تاریخچه تراکنش‌ها بدون تغییر وضعیت داده‌ها (عملیات فقط‌خواندنی) در UI نمایش داده می‌شود.
* **۷. روابط (<span dir="ltr">Use Case Relationships</span>):** `UC-06 «include» UC-01` (تایید اعتبار `JWT` در هر درخواست)
* **۸. جریان اصلی (<span dir="ltr">Basic Flow</span>):**
  - `1.0` کاربر صفحه موجودی یا تاریخچه را باز می‌کند (`A1`).
  - `2.0` سامانه درخواست `GET /api/inventory` یا `GET /api/transactions` را با توکن `JWT` و پارامترهای `page=1, limit=20` ارسال می‌کند (`E1`).
  - `3.0` لایه سرویس تعداد اقلام با وضعیت `IN_STOCK` هر کالا یا رکوردهای تاریخچه را از پایگاه‌داده واکشی و به ترتیب جدیدترین مرتب می‌کند.
  - `4.0` سامانه نتیجه را همراه با `total` و `totalPages` در جدول دسکتاپ یا کارت‌های موبایل نمایش می‌دهد.
* **۹. جریان‌های جایگزین (<span dir="ltr">Alternative Flows</span>):**
  - `A1 — جستجو و فیلتر:` کاربر عبارت جستجو (`search`: سریال، کد رهگیری، شماره بارنامه/حواله، نام، برند، مدل یا رنگ) یا نوع تراکنش (`INBOUND` / `OUTBOUND`) و صفحه هدف را انتخاب می‌کند؛ سامانه کوئری فیلترشده را برمی‌گرداند.
* **۱۰. استثناها (<span dir="ltr">Exceptions</span>):**
  - `E1 — منقضی شدن توکن یا خطای شبکه:` در صورت دریافت `401` کاربر به صفحه ورود هدایت می‌شود و در صورت قطعی شبکه پیام خطای قابل تلاش مجدد نمایش داده می‌شود.
* **۱۱. محدودیت‌ها (<span dir="ltr">Constraints</span>):** شمارش موجودی منحصراً باید از وضعیت واقعی اقلام فیزیکی (`IN_STOCK`) تبعیت کند و هیچ‌گاه عدد منفی نمایش ندهد؛ زمان پاسخ‌گویی در دیتابیس محلی زیر ۲۰۰ میلی‌ثانیه باشد.
* **۱۲. مشخصات رابط کاربری (<span dir="ltr">UI Specifications</span>):** ارجاع به `UI06-InventoryLogs` (فیلدهای کد در فونت `JetBrains Mono` با جهت `LTR` و نمایش وضعیت خالی `Empty State`).
* **۱۳. معیار پیچیدگی (<span dir="ltr">Metrics / Complexity</span>):** `Medium` (کوئری‌های Join و تجمیع + صفحه‌بندی).
* **۱۴. اولویت (<span dir="ltr">Priority</span>):** `High` (لازمه عملیاتی بررسی لحظه‌ای انبار پس از ثبت بارنامه/حواله در اسپرینت ۱).
* **۱۵. وضعیت (<span dir="ltr">Status</span>):** `Final (Approved for Alpha Implementation)`.
* **۱۶. نویسنده و تاریخچه (<span dir="ltr">Author & History</span>):** تیم کیوب (اشکان ارشدی و پویا دهقانی) — نسخه `1.0`.
* **۱۷. مراجع (<span dir="ltr">Reference Material</span>):** مصاحبه کارفرما (`1405/09/10`)، بک‌لاگ محصول (`US-05`) و مدل‌سازی <span dir="ltr">MOPS</span>.

</div>
