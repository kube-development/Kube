<div dir="rtl">



\# 🚀 برنامه انتشار محصول — کیوب (<span dir="ltr">Release Plan</span>)



> \*\*فاز مستندسازی:\*\* فاز ۳ — مدیریت چابک و آرتیفکت‌های اسکرام\\

> \*\*نسخه هدف:\*\* نقشه جامع تحویل \*\*نسخه آلفا (اسپرینت ۱)\*\* و \*\*نسخه بتا (اسپرینت ۲)\*\*



\---



\## ۱. نقشه راه انتشار نسخه‌ها (<span dir="ltr">Release Roadmap</span>)



پروژه \*\*کیوب\*\* در دو چرخه انتشار هدفمند تحویل داده می‌شود تا ابتدا هسته عملیاتی بدون خطای انبارداری (<span dir="ltr">MVP</span>) در اختیار کارفرما قرار گیرد و سپس امکانات مدیریتی و تحلیلی به آن افزوده شود:



<table dir="rtl" width="100%"> <thead> <tr> <th dir="rtl" align="right" style="text-align: right;" width="18%">نسخه انتشار</th> <th dir="rtl" align="right" style="text-align: right;" width="12%">مدت زمان</th> <th dir="rtl" align="right" style="text-align: right;" width="16%">محدوده استوری‌ها</th> <th dir="rtl" align="right" style="text-align: right;" width="34%">هدف کلان و خروجی قابل تحویل (<span dir="ltr">Increment</span>)</th> <th dir="rtl" align="right" style="text-align: right;" width="20%">معیار خروج نسخه (<span dir="ltr">Exit Criteria</span>)</th> </tr> </thead> <tbody> <tr> <td dir="rtl" align="right"><strong>نسخه آلفا (<span dir="ltr">v1.0-alpha</span>)<br>اسپرینت اول</strong></td> <td dir="rtl" align="right">۱۰ روز</td> <td dir="rtl" align="right">‏۶ استوری<br>(<span dir="ltr"><code>US-01</code></span> تا <span dir="ltr"><code>US-06</code></span>)<br>۲۸ امتیاز</td> <td dir="rtl" align="right">‏• سامانه عملیاتی احراز هویت <span dir="ltr">JWT</span> و <span dir="ltr">RBAC</span><br>‏• کاتالوگ لوازم خانگی + ثبت ورود و خروج با دو کد یکتا<br>‏• موجودی لحظه‌ای، جستجو و صفحه‌بندی<br>‏• اسکن موبایلی کدها و <span dir="ltr">OCR</span> رایگان با بازبینی دستی</td> <td dir="rtl" align="right">‏پاس شدن ۱۰۰٪ تست‌های پذیرش آلفا، تایید <span dir="ltr">DoD</span> و اجرای موفق دمو با کارفرما</td> </tr> <tr> <td dir="rtl" align="right"><strong>نسخه بتا (<span dir="ltr">v1.0-beta</span>)<br>اسپرینت دوم</strong></td> <td dir="rtl" align="right">۱۰ روز</td> <td dir="rtl" align="right">‏۵ استوری<br>(<span dir="ltr"><code>US-07</code></span> تا <span dir="ltr"><code>US-11</code></span>)</td> <td dir="rtl" align="right">‏• پنل گرافیکی مدیریت کاربران و سطوح دسترسی<br>‏• هشدار هوشمند کاهش موجودی<br>‏• گزارش‌گیری بازه‌ای و خروجی اکسل<br>‏• بایگانی دائمی تصاویر اسناد و داشبورد تحلیلی زنده</td> <td dir="rtl" align="right">‏اعمال بازخوردهای آلفا، استقرار نهایی، تحویل دفترچه راهنما و تایید نهایی کارفرما</td> </tr> </tbody> </table>



\---



\## ۲. نقاط عطف کلیدی اسپرینت اول (<span dir="ltr">Alpha Milestones</span>)



<table dir="rtl" width="100%"> <thead> <tr> <th dir="rtl" align="right" style="text-align: right;" width="16%">بازه زمانی</th> <th dir="rtl" align="right" style="text-align: right;" width="26%">نقطه عطف (<span dir="ltr">Milestone</span>)</th> <th dir="rtl" align="right" style="text-align: right;" width="58%">خروجی‌های مورد انتظار</th> </tr> </thead> <tbody> <tr> <td dir="rtl" align="right"><strong>روز ۱ تا ۲</strong></td> <td dir="rtl" align="right">تثبیت مستندات، معماری و دیزاین سیستم</td> <td dir="rtl" align="right">‏تکمیل <span dir="ltr"><code>UI-01</code></span> و <span dir="ltr"><code>UI-02</code></span> در فیگما، نهایی‌سازی قرارداد <span dir="ltr">API</span> و اسکیمای دیتابیس، و راه‌اندازی مخزن بک‌اند/فرانت‌اند</td> </tr> <tr> <td dir="rtl" align="right"><strong>روز ۳ تا ۵</strong></td> <td dir="rtl" align="right">وایرفریم، طراحی <span dir="ltr">Hi-Fi</span> و هسته بک‌اند</td> <td dir="rtl" align="right">‏تکمیل <span dir="ltr"><code>UI-03</code></span> تا <span dir="ltr"><code>UI-05</code></span> و پروتوتایپ فیگما + پیاده‌سازی <span dir="ltr"><code>US-01</code></span> تا <span dir="ltr"><code>US-03</code></span> در بک‌اند</td> </tr> <tr> <td dir="rtl" align="right"><strong>روز ۶ تا ۸</strong></td> <td dir="rtl" align="right">یکپارچه‌سازی فرانت‌اند، اسکنر و <span dir="ltr">OCR</span></td> <td dir="rtl" align="right">‏پیاده‌سازی <span dir="ltr"><code>US-04</code></span> تا <span dir="ltr"><code>US-06</code></span>، اتصال کامل فرانت‌اند به <span dir="ltr">API</span> و تست اسکن دوربین/<span dir="ltr">Tesseract.js</span></td> </tr> <tr> <td dir="rtl" align="right"><strong>روز ۹ تا ۱۰</strong></td> <td dir="rtl" align="right">تست پذیرش، <span dir="ltr">QA</span> و دمو نسخه آلفا</td> <td dir="rtl" align="right">‏اجرای چک‌لیست تست‌ها، <span dir="ltr">UI QA</span> روی موبایل واقعی، ثبت <span dir="ltr">Burndown/Velocity</span>، جلسه دمو و <span dir="ltr">Retrospective</span></td> </tr> </tbody> </table>



</div>

