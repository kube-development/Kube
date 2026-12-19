<div dir="rtl">

# ✅ تعریف «انجام‌شده» — کیوب (<span dir="ltr">Definition of Done — DoD</span>)

> **فاز مستندسازی:** فاز ۳ — مدیریت چابک و آرتیفکت‌های اسکرام  
> **معیار مرجع:** اصول اسکرام (<span dir="ltr">DoD</span> پایه و <span dir="ltr">Velocity</span>) و <span dir="ltr">Design QA</span>  
> **نسخه هدف:** قرارداد کیفی لازم‌الاجرا در نسخه‌های آلفا (اسپرینت ۱) و بتا (اسپرینت ۲)

---

## ۱. چهار شرط پایه <span dir="ltr">DoD</span>

هیچ استوری در پروژه کیوب صرفاً با اتمام کدنویسی وارد ستون <span dir="ltr"><code>Done</code></span> نمی‌شود، مگر اینکه هر ۴ اصل بنیادین زیر برقرار باشند:
1. **تکمیل کد (<span dir="ltr">The code should be complete</span>):** پیاده‌سازی فرانت‌اند، بک‌اند و لایه داده به‌طور کامل انجام شده و کار ناتمام یا موقتی باقی نمانده باشد.
2. **سالم بودن فرآیند ساخت (<span dir="ltr">The build shouldn't fail</span>):** پروژه در محیط هدف بدون خطای کامپایل، باندل یا راه‌اندازی اجرا شود.
3. **نشکستن مجموعه تست‌ها (<span dir="ltr">The test suite shouldn't be broken</span>):** تمامی تست‌های واحد، یکپارچه‌سازی و رگرسیون قبلی و جدید با موفقیت پاس شوند.
4. **اجرای صحیح محصول (<span dir="ltr">The product should run as expected</span>):** جریان کامل کاربری بدون خطا و مطابق معیارهای پذیرش کار کند.

---

## ۲. دروازه‌های کیفی پنج‌گانه کیوب برای انتقال از <span dir="ltr"><code>To Demo</code></span> به <span dir="ltr"><code>Done</code></span>

| دروازه کیفی | چک‌لیست قطعی و قابل راستی‌آزمایی | مسئول تایید |
| :--- | :--- | :--- |
| **۱. تحقق معیارهای پذیرش<br>(<span dir="ltr">Acceptance Criteria</span>)** | • تمام سناریوهای <span dir="ltr"><code>Given / When / Then</code></span> تعریف‌شده در <span dir="ltr"><code>sprint-planning.md</code></span> بدون استثنا اجرا و تایید شده باشند.<br>• کدهای وضعیت <span dir="ltr">HTTP</span> (<span dir="ltr"><code>200, 201, 400, 401, 403, 404, 409</code></span>) دقیقاً مطابق قرارداد فصل ۳ برگردانده و در UI نمایش داده شوند. | اشکان (<span dir="ltr">PO</span>) |
| **۲. کیفیت کد، معماری و امنیت<br>(<span dir="ltr">Architecture & SOLID</span>)** | • رعایت **معماری لایه‌ای بسته** (<span dir="ltr"><code>Routes → Controllers → Services → Repositories → SQLite</code></span>) و اصول **<span dir="ltr">SOLID</span>** (عدم دسترسی مستقیم لایه نمایش به لایه داده).<br>• استفاده از الگوهای مصوب فصل ۳ (<span dir="ltr"><code>Chain of Responsibility</code></span>، <span dir="ltr"><code>Adapter</code></span>، <span dir="ltr"><code>Factory Method</code></span>) و تراکنش اتمیک <span dir="ltr">SQLite</span>.<br>• نبود تنظیمات حساس <span dir="ltr">Hardcode</span> (استفاده از <span dir="ltr"><code>.env</code></span>) و ثبت کامیت‌ها با استاندارد <span dir="ltr">Conventional Commits</span>. | اشکان و پویا |
| **۳. انطباق <span dir="ltr">UI/UX</span> و دسترس‌پذیری** | • طراحی <span dir="ltr">Mobile-First (@1x: 390px)</span> با ناوبری در ناحیه دسترس شست (<span dir="ltr">Thumb Zone</span>) و واکنش‌گرا تا دسکتاپ ۱۲ ستونه (<span dir="ltr">1440px</span>).<br>• رعایت گرید ۸ نقطه‌ای، کنتراست <span dir="ltr">WCAG AA (≥ 4.5:1)</span>، **نبود رنگ مشکی خالص (`#000000`)**، جهت <span dir="ltr">RTL</span> فارسی و فونت <span dir="ltr">JetBrains Mono (LTR)</span> برای کدها.<br>• نبود داده جعلی (<span dir="ltr">Lorem Ipsum</span>) و پوشش کامل ماشین وضعیت فرم (`Displaying`, `Entering`, `Locked`, `Submitting`, `Error/Corrupt`, `Empty`). | پویا (<span dir="ltr">UI/UX & SM</span>) |
| **۴. تست و راستی‌آزمایی<br>(<span dir="ltr">V&V & Mobile QA</span>)** | • پاس شدن تست‌های یکپارچه‌سازی بک‌اند (شامل یکتایی هم‌زمان `tracking_code` و `serial_number`، تفکیک نقش `RBAC 403` و Rollback تراکنش).<br>• **<span dir="ltr">Design QA</span> عملی روی مرورگر موبایل واقعی** (اسکن دوربین و پنجره بازبینی دستی <span dir="ltr">Tesseract.js Web Worker</span>). | اشکان و پویا |
| **۵. به‌روزرسانی مستندات<br>(<span dir="ltr">Code-Only Wiki Sync</span>)** | • ثبت هرگونه تغییر در قرارداد <span dir="ltr">API</span>، دیتابیس، توکن‌های طراحی یا کامپوننت‌ها درون پوشه <span dir="ltr"><code>documentation/</code></span>.<br>• به‌روزرسانی وضعیت کارت در بورد ۵ ستونه اسکرام. | پویا (<span dir="ltr">SM</span>) |

---

## ۳. قانون محاسبه <span dir="ltr">Velocity</span> و دمو

* **قانون صفر یا صد (<span dir="ltr">No Partial Points</span>):** در جلسه <span dir="ltr">Sprint Demo</span> تنها امتیاز استوری‌هایی در <span dir="ltr">Actual Velocity</span> جمع زده می‌شود که **۱۰۰٪ دروازه‌های بالا** را پاس کرده باشند. استوری نیمه‌کاره امتیاز صفر می‌گیرد و با تصمیم <span dir="ltr">PO</span> به اسپرینت بعد یا بک‌لاگ بازمی‌گردد.
* **<span dir="ltr">Velocity is not a KPI</span>:** سرعت تیم صرفاً برای تخمین ظرفیت برنامه‌ریزی اسپرینت‌های بعدی کاربرد دارد و معیار ارزیابی عملکرد افراد نیست.

</div>
