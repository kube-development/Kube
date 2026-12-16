<div dir="rtl">



\# ✅ تعریف «انجام‌شده» — کیوب (<span dir="ltr">Definition of Done — DoD</span>)



> \*\*فاز مستندسازی:\*\* فاز ۳ — مدیریت چابک و آرتیفکت‌های اسکرام\\

> \*\*نسخه هدف:\*\* نسخه آلفا (اسپرینت ۱) — قرارداد کیفی لازم‌الاجرا برای ورود هر استوری به ستون `Done` در <span dir="ltr">ClickUp</span>



\---



\## ۱. معیارهای الزامی ورود به ستون <span dir="ltr"><code>Done</code></span>



در پروژه \*\*کیوب\*\*، هیچ استوری یا تسکی صرفاً با «تمام شدن کدنویسی» انجام‌شده محسوب نمی‌شود. یک استوری تنها زمانی مجاز به انتقال از ستون <span dir="ltr"><code>To Demo</code></span> به <span dir="ltr"><code>Done</code></span> است که \*\*تمامی ۵ دروازه کیفی زیر\*\* برای آن تایید شده باشند:



<table dir="rtl" width="100%"> <thead> <tr> <th dir="rtl" align="right" style="text-align: right;" width="20%">دروازه کیفی</th> <th dir="rtl" align="right" style="text-align: right;" width="62%">شرایط قطعی و قابل بررسی (<span dir="ltr">Checklist</span>)</th> <th dir="rtl" align="right" style="text-align: right;" width="18%">مسئول تایید</th> </tr> </thead> <tbody> <tr> <td dir="rtl" align="right"><strong>۱. تحقق معیارهای پذیرش<br>(<span dir="ltr">Acceptance Criteria</span>)</strong></td> <td dir="rtl" align="right">‏• تمام سناریوهای <span dir="ltr"><code>Given / When / Then</code></span> تعریف‌شده در <span dir="ltr"><code>sprint-planning.md</code></span> بدون استثنا اجرا و تایید شده باشند.<br>‏• خطاهای صریح <span dir="ltr">HTTP</span> (<span dir="ltr"><code>400, 401, 403, 404, 409</code></span>) مطابق قرارداد برگردانده و در رابط کاربری نمایش داده شوند.</td> <td dir="rtl" align="right">اشکان (PO)</td> </tr> <tr> <td dir="rtl" align="right"><strong>۲. کیفیت کد و معماری<br>(<span dir="ltr">Code \& Architecture</span>)</strong></td> <td dir="rtl" align="right">‏• رعایت کامل معماری لایه‌ای بسته (<span dir="ltr">Closed Layers</span>) و اصول <span dir="ltr">SOLID</span> (عدم اتصال مستقیم نمایش به دیتابیس).<br>‏• نبود هیچ خطا در فرآیند <span dir="ltr">Build</span> و نبود تنظیمات حساس <span dir="ltr">Hardcode</span> (استفاده از <span dir="ltr"><code>.env</code></span>).<br>‏• ثبت کد تمیز در گیت با پیام کامیت استاندارد (<span dir="ltr">Conventional Commits</span>).</td> <td dir="rtl" align="right">اشکان و پویا</td> </tr> <tr> <td dir="rtl" align="right"><strong>۳. انطباق <span dir="ltr">UI/UX</span> و دسترس‌پذیری</strong></td> <td dir="rtl" align="right">‏• تطابق بصری با فایل فیگما در هر دو نمای موبایل (<span dir="ltr"><code>390px</code></span>) و دسکتاپ (<span dir="ltr"><code>1440px</code></span>) و هر دو تم <span dir="ltr">Light/Dark</span>.<br>‏• رعایت کنتراست <span dir="ltr">WCAG AA</span>، نبود رنگ مشکی خالص (<span dir="ltr"><code>#000000</code></span>)، جهت <span dir="ltr">RTL</span> فارسی و جهت <span dir="ltr">LTR</span> با <span dir="ltr">JetBrains Mono</span> برای کدها.<br>‏• پوشش کامل حالات <span dir="ltr"><code>Loading / Skeleton</code></span>، <span dir="ltr"><code>Empty</code></span>، <span dir="ltr"><code>Error</code></span> و <span dir="ltr"><code>Submitting-Locked</code></span>.</td> <td dir="rtl" align="right">پویا (UI/UX \& SM)</td> </tr> <tr> <td dir="rtl" align="right"><strong>۴. تست و راستی‌آزمایی<br>(<span dir="ltr">Verification</span>)</strong></td> <td dir="rtl" align="right">‏• پاس شدن تست‌های واحد/یکپارچه‌سازی بک‌اند (به‌ویژه تست یکتایی کد رهگیری و سریال).<br>‏• تست عملی جریان کاربری روی مرورگر موبایل واقعی (به‌ویژه اسکن دوربین و بازبینی دستی <span dir="ltr">OCR</span>).</td> <td dir="rtl" align="right">اشکان و پویا</td> </tr> <tr> <td dir="rtl" align="right"><strong>۵. به‌روزرسانی مستندات<br>(<span dir="ltr">Documentation</span>)</strong></td> <td dir="rtl" align="right">‏• ثبت هرگونه تغییر در قرارداد <span dir="ltr">API</span>، دیتابیس یا کامپوننت‌ها درون پوشه <span dir="ltr"><code>documentation/</code></span>.<br>‏• به‌روزرسانی وضعیت کارت در بورد <span dir="ltr">ClickUp</span>.</td> <td dir="rtl" align="right">پویا (SM)</td> </tr> </tbody> </table>



\---



\## ۲. قانون محاسبه <span dir="ltr">Velocity</span> بر اساس <span dir="ltr">DoD</span>



مطابق اصول اسکرام، در پایان اسپرینت اول \*\*تنها امتیاز استوری‌هایی در <span dir="ltr">Actual Velocity</span> محاسبه می‌شود که ۱۰۰٪ معیارهای جدول بالا را پاس کرده باشند\*\*. هر استوری که حتی یک معیار پذیرش آن ناقص باشد، امتیاز صفر دریافت کرده و برای تصمیم‌گیری به <span dir="ltr">Product Backlog</span> بازگردانده می‌شود.



</div>

