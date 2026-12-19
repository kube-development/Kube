<div dir="rtl">

# 🗓️ برنامه‌ریزی و معیارهای پذیرش اسپرینت اول — کیوب (<span dir="ltr">Sprint 1 Planning</span>)

> **فاز مستندسازی:** فاز ۳ — مدیریت چابک و آرتیفکت‌های اسکرام  
> **چارچوب نگارش:** فرآیند ۳ مرحله‌ای <span dir="ltr">Sprint Planning</span> و تفکیک <span dir="ltr">Story vs Acceptance Criteria</span>  
> **حاضران جلسه برنامه‌ریزی:** اشکان ارشدی (<span dir="ltr">PO</span>) و پویا دهقانی (<span dir="ltr">SM</span>)  
> **مدت زمان اسپرینت اول:** ۱۰ روز | **ظرفیت هدف:** ۲۸ امتیاز (<span dir="ltr"><code>US-01</code></span> تا <span dir="ltr"><code>US-06</code></span>)

---

## ۱. استوری اول (<span dir="ltr"><code>US-01</code></span> / <span dir="ltr"><code>F1</code></span>): ورود به سامانه و کنترل دسترسی (<span dir="ltr">RBAC</span>)
* **امتیاز تخمینی:** <span dir="ltr"><code>3 Story Points</code></span>
* **شرح استوری:** به‌عنوان یک کاربر (مدیر یا انباردار)، می‌خواهم با نام کاربری و رمز عبور وارد سامانه شوم تا بر اساس سطح دسترسی خود به پنل مدیریت انبار دسترسی داشته باشم.
* **معیارهای پذیرش (<span dir="ltr">Acceptance Criteria</span>):**
  1. **<span dir="ltr">Given</span>:** کاربر در صفحه ورود قرار دارد و حساب کاربری فعال است.  
     **<span dir="ltr">When</span>:** نام کاربری و رمز عبور معتبر را در `POST /api/auth/login` ارسال می‌کند.  
     **<span dir="ltr">Then</span>:** توکن <span dir="ltr"><code>JWT</code></span> همراه با نقش کاربر (`ADMIN` یا `CLERK`) و کد وضعیت <span dir="ltr"><code>200 OK</code></span> بازگردانده شده و کاربر به داشبورد متناسب با نقش هدایت می‌شود.
  2. **<span dir="ltr">Given</span>:** کاربر در صفحه ورود قرار دارد.  
     **<span dir="ltr">When</span>:** نام کاربری یا رمز عبور اشتباه وارد می‌کند.  
     **<span dir="ltr">Then</span>:** سامانه کد خطای <span dir="ltr"><code>401 Unauthorized</code></span> را با پیام فارسی واضح برمی‌گرداند و اجازه ورود نمی‌دهد.
  3. **<span dir="ltr">Given</span>:** کاربر با نقش انباردار (`CLERK`) وارد سامانه شده است.  
     **<span dir="ltr">When</span>:** تلاش کند به عملیات اختصاصی مدیر (تعریف، ویرایش یا حذف کالا در `/api/products`) دسترسی پیدا کند.  
     **<span dir="ltr">Then</span>:** میان‌افزار `AuthorizeRoleMiddleware` دسترسی را مسدود کرده و خطای <span dir="ltr"><code>403 Forbidden</code></span> برمی‌گرداند.

---

## ۲. استوری دوم (<span dir="ltr"><code>US-02</code></span> / <span dir="ltr"><code>F2</code></span>): تعریف و مدیریت کاتالوگ لوازم خانگی
* **امتیاز تخمینی:** <span dir="ltr"><code>5 Story Points</code></span>
* **شرح استوری:** به‌عنوان مدیر انبار، می‌خواهم اقلام لوازم خانگی را با مشخصات کامل (نام، برند، مدل، رنگ، دسته‌بندی و مشخصات فنی) ثبت، ویرایش یا حذف کنم تا کاتالوگ پایه انبار دقیق و منظم باشد.
* **معیارهای پذیرش (<span dir="ltr">Acceptance Criteria</span>):**
  1. **<span dir="ltr">Given</span>:** مدیر انبار (`ADMIN`) وارد بخش کاتالوگ شده است.  
     **<span dir="ltr">When</span>:** فرم افزودن کالا را با فیلدهای الزامی (نام، برند، مدل، رنگ، دسته‌بندی) در `POST /api/products` ثبت می‌کند.  
     **<span dir="ltr">Then</span>:** کالای جدید با کد <span dir="ltr"><code>201 Created</code></span> در پایگاه‌داده ذخیره شده و در لیست کاتالوگ نمایش داده می‌شود.
  2. **<span dir="ltr">Given</span>:** ترکیبی از برند، مدل و رنگ قبلاً در کاتالوگ ثبت شده است.  
     **<span dir="ltr">When</span>:** مدیر اقدام به ثبت کالای تکراری با همان مشخصات می‌کند.  
     **<span dir="ltr">Then</span>:** سامانه از ثبت تکراری جلوگیری کرده و خطای <span dir="ltr"><code>409 Conflict</code></span> برمی‌گرداند.
  3. **<span dir="ltr">Given</span>:** کالایی دارای موجودی فعال یا سابقه ورود/خروج در انبار است.  
     **<span dir="ltr">When</span>:** مدیر درخواست `DELETE /api/products/:id` را ثبت می‌کند.  
     **<span dir="ltr">Then</span>:** سامانه برای حفظ یکپارچگی تاریخچه عملیات را متوقف کرده و کد خطای <span dir="ltr"><code>409 Conflict</code></span> نمایش می‌دهد.

---

## ۳. استوری سوم (<span dir="ltr"><code>US-03</code></span> / <span dir="ltr"><code>F3</code></span>): ثبت بارنامه و ورود کالا با دو کد یکتا
* **امتیاز تخمینی:** <span dir="ltr"><code>5 Story Points</code></span>
* **شرح استوری:** به‌عنوان مدیر یا انباردار، می‌خواهم ورود هر عدد کالا را همراه با شماره بارنامه، کد رهگیری یکتا و شماره سریال یکتا ثبت کنم تا موجودی به‌روز شده و لاگ زمانی ذخیره شود.
* **معیارهای پذیرش (<span dir="ltr">Acceptance Criteria</span>):**
  1. **<span dir="ltr">Given</span>:** کاربر احراز هویت شده در صفحه ورود کالا قرار دارد و کالا در کاتالوگ تعریف شده است.  
     **<span dir="ltr">When</span>:** شماره بارنامه، شناسه کالا، `tracking_code` و `serial_number` یکتا را به `POST /api/inbound` ارسال می‌کند.  
     **<span dir="ltr">Then</span>:** درون یک تراکنش اتمیک (`BEGIN...COMMIT`)، قلم جدید با وضعیت `IN_STOCK` ثبت، موجودی کالا ۱ واحد زیاد و لاگ ورود با نام کاربر و ساعت دقیق ذخیره شده و کد <span dir="ltr"><code>201 Created</code></span> برگردانده می‌شود.
  2. **<span dir="ltr">Given</span>:** `tracking_code` یا `serial_number` واردشده قبلاً در جدول `inventory_items` ثبت شده است.  
     **<span dir="ltr">When</span>:** کاربر اقدام به ثبت مجدد آن می‌کند.  
     **<span dir="ltr">Then</span>:** تراکنش لغو (`Rollback`) شده و خطای <span dir="ltr"><code>409 Conflict</code></span> با مشخص کردن دقیق فیلد تکراری (`duplicateField`) برگردانده می‌شود.
  3. **<span dir="ltr">Given</span>:** شناسه کالای ارسال‌شده در جدول `products` وجود ندارد.  
     **<span dir="ltr">When</span>:** درخواست ورود ارسال می‌شود.  
     **<span dir="ltr">Then</span>:** سامانه خطای <span dir="ltr"><code>404 Not Found</code></span> برمی‌گرداند.

---

## ۴. استوری چهارم (<span dir="ltr"><code>US-04</code></span> / <span dir="ltr"><code>F4</code></span>): ثبت حواله و خروج کالا با تطبیق کدهای یکتا
* **امتیاز تخمینی:** <span dir="ltr"><code>5 Story Points</code></span>
* **شرح استوری:** به‌عنوان مدیر یا انباردار، می‌خواهم خروج کالا را با شماره حواله و شماره سریال (و یا کد رهگیری) ثبت کنم تا پس از تطبیق کدها، موجودی کسر شده و تاریخچه خروج قابل پیگیری باشد.
* **معیارهای پذیرش (<span dir="ltr">Acceptance Criteria</span>):**
  1. **<span dir="ltr">Given</span>:** قلمی با وضعیت `IN_STOCK` در انبار وجود دارد.  
     **<span dir="ltr">When</span>:** کاربر شماره حواله و کد رهگیری/شماره سریال معتبر آن را به `POST /api/outbound` ارسال می‌کند.  
     **<span dir="ltr">Then</span>:** درون تراکنش اتمیک وضعیت قلم به `DISPATCHED` تغییر یافته، موجودی ۱ واحد کسر و لاگ خروج با کدهای یکتا، نام کاربر و تاریخ و ساعت دقیق ذخیره شده و پاسخ <span dir="ltr"><code>200 OK</code></span> بازگردانده می‌شود.
  2. **<span dir="ltr">Given</span>:** کاربر هم‌زمان هر دو کد `tracking_code` و `serial_number` را ارسال کرده اما این دو متعلق به یک قلم یکسان نیستند.  
     **<span dir="ltr">When</span>:** درخواست خروج ارسال می‌شود.  
     **<span dir="ltr">Then</span>:** سامانه عملیات را متوقف کرده و خطای <span dir="ltr"><code>400 Bad Request</code></span> («عدم تطابق شماره سریال و کد رهگیری») برمی‌گرداند.
  3. **<span dir="ltr">Given</span>:** قلم در سامانه یافت نشود یا وضعیت آن قبلاً `DISPATCHED` شده باشد.  
     **<span dir="ltr">When</span>:** درخواست خروج ثبت می‌شود.  
     **<span dir="ltr">Then</span>:** سامانه به ترتیب کد <span dir="ltr"><code>404 Not Found</code></span> (ناموجود) یا <span dir="ltr"><code>409 Conflict</code></span> (خروج قبلی / جلوگیری از موجودی منفی) را برمی‌گرداند.

---

## ۵. استوری پنجم (<span dir="ltr"><code>US-05</code></span>): مشاهده موجودی لحظه‌ای، جستجو و صفحه‌بندی
* **امتیاز تخمینی:** <span dir="ltr"><code>5 Story Points</code></span>
* **شرح استوری:** به‌عنوان مدیر یا انباردار، می‌خواهم موجودی لحظه‌ای کالاها، وضعیت اقلام و جدول تاریخچه ورود و خروج را با جستجو، فیلتر و صفحه‌بندی سریع مشاهده کنم.
* **معیارهای پذیرش (<span dir="ltr">Acceptance Criteria</span>):**
  1. **<span dir="ltr">Given</span>:** کالاها و تراکنش‌هایی در سامانه ثبت شده‌اند.  
     **<span dir="ltr">When</span>:** کاربر صفحات موجودی یا تاریخچه را با پارامترهای `page` و `limit` درخواست می‌کند.  
     **<span dir="ltr">Then</span>:** موجودی دقیق `IN_STOCK` هر کالا یا لیست تراکنش‌ها به ترتیب جدیدترین همراه با متادیتای صفحه‌بندی (`total`, `page`, `limit`, `totalPages`) و کد <span dir="ltr"><code>200 OK</code></span> برگردانده می‌شود.
  2. **<span dir="ltr">Given</span>:** کاربر عبارتی (سریال، کد رهگیری، شماره سند، نام، برند، مدل یا رنگ) وارد کرده یا فیلتر نوع (`INBOUND` / `OUTBOUND`) انتخاب می‌کند.  
     **<span dir="ltr">When</span>:** جستجو اجرا می‌شود.  
     **<span dir="ltr">Then</span>:** تنها موارد منطبق بر اساس معیار جستجو و فیلتر بازگردانده می‌شوند.

---

## ۶. استوری ششم (<span dir="ltr"><code>US-06</code></span> / <span dir="ltr"><code>F5</code></span>): اسکن موبایلی و استخراج هوشمند متن (<span dir="ltr">OCR</span>) با تایید دستی
* **امتیاز تخمینی:** <span dir="ltr"><code>5 Story Points</code></span>
* **شرح استوری:** به‌عنوان انباردار، می‌خواهم تصویر بارنامه/حواله و کد روی کارتن را با دوربین موبایل اسکن کرده و پس از بازبینی و ویرایش دستی خروجی، فرم ورود یا خروج را سریعاً پر کنم.
* **معیارهای پذیرش (<span dir="ltr">Acceptance Criteria</span>):**
  1. **<span dir="ltr">Given</span>:** انباردار روی صفحه ورود یا خروج دکمه «اسکن سند» را لمس کرده و مجوز دوربین موبایل (`MediaDevices API`) صادر شده است.  
     **<span dir="ltr">When</span>:** تصویر سند (حداکثر ۵ مگابایت، فرمت <span dir="ltr"><code>JPG/PNG/WEBP</code></span>) ثبت می‌شود.  
     **<span dir="ltr">Then</span>:** موتور `Tesseract.js` به‌صورت محلی درون `Web Worker (WASM)` مرورگر (عایق‌شده با `TesseractOcrAdapter` و `DocumentParserFactory`) متن فارسی/انگلیسی را استخراج، ارقام فارسی را نرمال‌سازی و فیلدهای پیشنهادی را **بدون ارسال تصویر به سرور و بدون ذخیره در دیتابیس** در پنجره بازبینی (`Review Modal`) نمایش می‌دهد تا کاربر پیش از پر شدن فرم آن‌ها را ویرایش و تایید کند.
  2. **<span dir="ltr">Given</span>:** کیفیت تصویر پایین است یا مجوز دوربین رد شده است.  
     **<span dir="ltr">When</span>:** خطای دوربین یا `OCR` رخ می‌دهد.  
     **<span dir="ltr">Then</span>:** سامانه پیام راهنما نمایش داده و بدون قفل شدن فرم، امکان ورود یا اصلاح دستی کدها را در دسترس نگه می‌دارد.

</div>
