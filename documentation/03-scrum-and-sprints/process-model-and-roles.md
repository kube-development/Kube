<div dir="rtl">



\# ⚙️ مدل فرآیندی و نقش‌های تیم دونفره — کیوب (<span dir="ltr">Process Model \& Roles</span>)



> \*\*فاز مستندسازی:\*\* فاز ۳ — مدیریت چابک و آرتیفکت‌های اسکرام\\

> \*\*نسخه هدف:\*\* نسخه آلفا (اسپرینت ۱) — چارچوب همکاری تیم در کل پروژه



\---



\## ۱. توجیه مهندسی انتخاب مدل فرآیندی (<span dir="ltr">Scrum / Iterative \& Incremental</span>)



با توجه به ماهیت پروژه \*\*کیوب\*\* (نیاز به بازخورد مستقیم کارفرما در پایان هر فاز، وجود ریسک فنی در بخش <span dir="ltr">OCR</span> موبایلی، و تحویل دو مرحله‌ای در نسخه‌های \*\*آلفا\*\* و \*\*بتا\*\*)، مدل \*\*اسکرام چابک (تکرارشونده و افزایشی)\*\* به‌جای مدل آبشاری (<span dir="ltr">Waterfall</span>) انتخاب شده است:



\* \*\*تحویل ارزش سریع:\*\* هسته حیاتی انبارداری (<span dir="ltr">US-01</span> تا <span dir="ltr">US-06</span>) در پایان اسپرینت ۱۰ روزه اول به‌صورت یک نسخه قابل اجرا (<span dir="ltr">Alpha Increment</span>) تحویل و دمو می‌شود.

\* \*\*کنترل ریسک و انعطاف:\*\* بازخورد واقعی آقای ارشدی پس از دمو نسخه آلفا، مستقیماً جهت بهبود تجربه کاربری در اسپرینت دوم (نسخه بتا) اعمال می‌گردد.

\* \*\*چابکی منضبط (<span dir="ltr">Agility ≠ شتاب‌زدگی</span>):\*\* سرعت اجرا هرگز به بهای نقض معماری لایه‌ای بسته، حذف تست‌ها یا افت کیفیت <span dir="ltr">UI/UX</span> تمام نمی‌شود.



\---



\## ۲. تفکیک نقش‌ها در تیم دونفره (<span dir="ltr">Dual-Member Role Allocation</span>)



در تیم دونفره پروژه کیوب هیچ سلسله‌مراتب دستوری وجود ندارد؛ بلکه مسئولیت‌های اسکرام و فنی به‌صورت متوازن و شفاف بین دو عضو تقسیم شده‌اند:



<table dir="rtl" width="100%"> <thead> <tr> <th dir="rtl" align="right" style="text-align: right;" width="16%">عضو تیم</th> <th dir="rtl" align="right" style="text-align: right;" width="26%">نقش‌های رسمی</th> <th dir="rtl" align="right" style="text-align: right;" width="58%">حوزه مسئولیت‌ها و خروجی‌های کلیدی</th> </tr> </thead> <tbody> <tr> <td dir="rtl" align="right"><strong>اشکان ارشدی</strong></td> <td dir="rtl" align="right">‏• مالک محصول (<span dir="ltr">Product Owner</span>)<br>‏• طراح فنی (<span dir="ltr">Technical Designer</span>)<br>‏• توسعه‌دهنده بک‌اند (<span dir="ltr">Backend Dev</span>)</td> <td dir="rtl" align="right">‏• ارتباط مستقیم با کارفرما، اولویت‌بندی <span dir="ltr">Product Backlog</span> و تایید نهایی <span dir="ltr">Acceptance Criteria</span><br>‏• طراحی معماری سه‌لایه بسته، مدل‌سازی <span dir="ltr">UML</span>، طراحی پایگاه‌داده و قرارداد <span dir="ltr">API</span><br>‏• پیاده‌سازی بک‌اند، احراز هویت <span dir="ltr">JWT</span>، کنترل دسترسی <span dir="ltr">RBAC</span>، منطق دو کد یکتا و سرویس رایگان <span dir="ltr">OCR</span></td> </tr> <tr> <td dir="rtl" align="right"><strong>پویا دهقانی</strong></td> <td dir="rtl" align="right">‏• اسکرام مستر (<span dir="ltr">Scrum Master</span>)<br>‏• طراح رابط کاربری (<span dir="ltr">UI/UX Designer</span>)<br>‏• توسعه‌دهنده فرانت‌اند (<span dir="ltr">Frontend Dev</span>)</td> <td dir="rtl" align="right">‏• تسهیل مراسم اسکرام، مدیریت بورد <span dir="ltr">ClickUp</span>، ثبت لاگ استندآپ و نظارت بر رعایت <span dir="ltr">DoD</span><br>‏• طراحی دیزاین سیستم، کامپوننت‌های <span dir="ltr">Atomic Design</span>، وایرفریم، <span dir="ltr">Hi-Fi (Light/Dark)</span> و پروتوتایپ در فیگما<br>‏• پیاده‌سازی فرانت‌اند واکنش‌گرا (<span dir="ltr">Mobile-First RTL</span>)، اسکنر دوربین موبایل، اتصال به <span dir="ltr">API</span> و <span dir="ltr">UI QA</span></td> </tr> </tbody> </table>



\---



\## ۳. قانون مدیریت تعارض نقش‌ها و تعیین تسک‌ها



\* \*\*تعیین «چه چیزی» در برابر «چگونه»:\*\* اولویت و چیستی استوری‌ها (<span dir="ltr">What</span>) توسط \*\*اشکان (PO)\*\* مشخص می‌شود، اما برآورد امتیاز، شکستن تسک‌های فنی و چگونگی پیاده‌سازی (<span dir="ltr">How</span>) به‌صورت مشترک و توافقی توسط هر دو عضو در جلسه <span dir="ltr">Sprint Planning</span> انجام می‌گیرد.

\* \*\*جلوگیری از تعارض منافع (کلاه دوگانه):\*\* هنگامی که اشکان به‌عنوان توسعه‌دهنده بک‌اند کدی را می‌نویسد، بازبینی نهایی انطباق آن با معیارهای پذیرش و <span dir="ltr">DoD</span> به‌صورت مشترک با پویا انجام می‌شود؛ به همین ترتیب، در زمان تغییر محدوده حین اسپرینت، پویا در نقش اسکرام مستر از اضافه شدن تسک جدید بدون حذف تسک هم‌وزن جلوگیری می‌کند.



</div>

