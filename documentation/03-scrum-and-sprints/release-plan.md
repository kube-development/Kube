<div dir="rtl">

# 🚀 برنامه انتشار محصول — کیوب (<span dir="ltr">Release Plan</span>)

> **فاز مستندسازی:** فاز ۳ — مدیریت چابک و آرتیفکت‌های اسکرام  
> **چارچوب برنامه‌ریزی:** تحویل افزایشی (<span dir="ltr">Incremental Release</span>) و بازبینی <span dir="ltr">Vision & Mission</span> پیش از آغاز هر اسپرینت  
> **نسخه هدف:** نقشه جامع تحویل **نسخه آلفا (<span dir="ltr">v1.0-alpha</span>)** و **نسخه بتا (<span dir="ltr">v1.0-beta</span>)**

---

## ۱. نقشه راه انتشار نسخه‌ها (<span dir="ltr">Release Roadmap</span>)

پروژه **کیوب** در دو چرخه انتشار هدفمند (اسپرینت ۱۰ روزه برای آلفا و اسپرینت ۱۰ روزه برای بتا) تحویل داده می‌شود تا ابتدا هسته عملیاتی بدون خطای انبارداری (<span dir="ltr">MVP</span>) در اختیار کارفرما قرار گیرد و سپس امکانات مدیریتی و تحلیلی افزوده شود:

| نسخه انتشار | مدت زمان | محدوده استوری‌ها | هدف کلان و خروجی قابل تحویل (<span dir="ltr">Increment</span>) | معیار خروج نسخه (<span dir="ltr">Exit Criteria</span>) |
| :--- | :---: | :--- | :--- | :--- |
| **نسخه آلفا (<span dir="ltr">v1.0-alpha</span>)**<br>اسپرینت ۱ | ۱۰ روز | **۶ استوری** (<span dir="ltr"><code>US-01</code></span> تا <span dir="ltr"><code>US-06</code></span>)<br>**۲۸ امتیاز** | • سامانه عملیاتی با معماری لایه‌ای بسته (<span dir="ltr">Closed Layered</span>)<br>• احراز هویت <span dir="ltr">JWT</span> و تفکیک نقش <span dir="ltr">RBAC</span> (<span dir="ltr">Admin / Clerk</span>)<br>• کاتالوگ لوازم خانگی + ثبت ورود و خروج با دو کد یکتا (<span dir="ltr"><code>tracking_code</code></span> و <span dir="ltr"><code>serial_number</code></span>)<br>• موجودی لحظه‌ای، جستجو و صفحه‌بندی (<span dir="ltr"><code>US-05</code></span>)<br>• اسکن موبایلی و <span dir="ltr">OCR</span> سمت کلاینت (<span dir="ltr"><code>Tesseract.js Web Worker</code></span>) با تایید دستی | پاس شدن ۱۰۰٪ معیارهای پذیرش آلفا، تحقق کامل ۵ گیت <span dir="ltr">DoD</span>، پاس شدن تست‌های خودکار و اجرای موفق <span dir="ltr">Sprint 1 Demo</span> با کارفرما |
| **نسخه بتا (<span dir="ltr">v1.0-beta</span>)**<br>اسپرینت ۲ | ۱۰ روز | **۵ استوری** (<span dir="ltr"><code>US-07</code></span> تا <span dir="ltr"><code>US-11</code></span>)<br>**۲۳ امتیاز** *(برآورد اولیه)* | • پنل گرافیکی مدیریت کاربران و سطوح دسترسی (<span dir="ltr">US-07</span>)<br>• تعریف حداقل موجودی و هشدار کاهش موجودی (<span dir="ltr">US-08</span>)<br>• گزارش‌گیری بازه‌ای و خروجی اکسل (<span dir="ltr">US-09</span>)<br>• بایگانی دائمی تصاویر بارنامه و حواله (<span dir="ltr">US-10</span>)<br>• داشبورد تحلیلی زنده (<span dir="ltr">US-11</span>) | اعمال کامل بازخوردهای دموی آلفا، تکمیل مدل‌های <span dir="ltr">Beta</span>، پاس شدن تست‌های رگرسیون و پذیرش، تحویل راهنمای کاربر (<span dir="ltr">User Manual</span>) و تایید نهایی کارفرما |

> **توضیح هم‌ترازی با فصل سوم (<span dir="ltr">UML</span>):** در اسناد فصل سوم، ۵ قابلیت اصلی سامانه (`F1` تا `F5` متناظر با `US-01`, `US-02`, `US-03`, `US-04`, `US-06`) مدل‌سازی شده‌اند؛ استوری `US-05` (موجودی لحظه‌ای، جستجو و صفحه‌بندی) نیز به‌عنوان قابلیت تکمیلی و ضروری پنل عملیاتی در همین نسخه آلفا پیاده‌سازی و تحویل می‌گردد.

---

## ۲. نقاط عطف کلیدی اسپرینت اول (<span dir="ltr">Alpha Milestones</span>)

| بازه زمانی | نقطه عطف (<span dir="ltr">Milestone</span>) | خروجی‌های مورد انتظار |
| :--- | :--- | :--- |
| **روز ۱ تا ۲** | تثبیت مستندات، طراحی فصل ۳ و دیزاین سیستم | تکمیل بک‌لاگ، مدل‌های `MOPS / MOSS / MOAS`، قرارداد دقیق دیتابیس و API، و تثبیت دیزاین سیستم (`UI-01` / `UI-02`) |
| **روز ۳ تا ۵** | پیاده‌سازی هسته لایه‌ای بک‌اند و وایرفریم/فلوهای UI | راه‌اندازی اسکلت لایه‌ای بسته بک‌اند (`US-01` تا `US-03` + `US-05`) و تثبیت فلوها و کامپوننت‌های `Atomic Design` فرانت‌اند |
| **روز ۶ تا ۸** | تکمیل عملیات خروج، جستجو، اسکنر دوربین و <span dir="ltr">OCR</span> | پیاده‌سازی `US-04` و `US-06` (`TesseractOcrAdapter` + `DocumentParserFactory` در `Web Worker`) و اتصال کامل فرانت‌اند <span dir="ltr">Mobile-First RTL</span> به API |
| **روز ۹ تا ۱۰** | <span dir="ltr">Verification & Validation</span>، <span dir="ltr">Mobile QA</span> و دمو آلفا | اجرای تست‌های یکپارچه‌سازی و امنیتی، <span dir="ltr">Design QA</span> روی موبایل واقعی، به‌روزرسانی <span dir="ltr">Burndown/Velocity</span>، جلسه <span dir="ltr">Sprint Demo</span> و <span dir="ltr">Retrospective</span> |

</div>
