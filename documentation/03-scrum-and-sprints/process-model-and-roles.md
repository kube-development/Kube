<div dir="rtl">

# ⚙️ مدل فرآیندی، خط تولید نرم‌افزار و نقش‌های تیم — کیوب (<span dir="ltr">Process Model & Roles</span>)

> **فاز مستندسازی:** فاز ۳ — مدیریت چابک و آرتیفکت‌های اسکرام  
> **چارچوب فرآیندی:** چرخه <span dir="ltr">SDLC</span>، اسکرام چابک و <span dir="ltr">Unified Process</span>  
> **نسخه هدف:** نسخه آلفا (اسپرینت ۱) و نسخه بتا (اسپرینت ۲)

---

## ۱. توجیه مهندسی مدل فرآیندی (<span dir="ltr">Agile Scrum + Unified Process Alignment</span>)

مطابق اصل **«انتخاب فرآیند متناسب با پروژه»**، یک پروژه مهندسی نرم‌افزار می‌تواند نقاط قوت مدل‌های **تکرارشونده (Iterative)** و **موازی (Parallel)** را ترکیب کند. پروژه **کیوب** به دلیل نیاز به بازخورد مستقیم کارفرما (آقای علی ارشدی) پس از هر برش عملیاتی، وجود ریسک فنی در بخش <span dir="ltr">OCR</span> موبایلی و الزام تحویل دو مرحله‌ای (**آلفا** و **بتا**)، از **چارچوب اسکرام چابک** در کنار جریان‌های چهارگانه **<span dir="ltr">Unified Process (Inception, Elaboration, Construction, Transition)</span>** بهره می‌برد:

* **تحویل ارزش افزایشی (<span dir="ltr">Incremental MVP</span>):** به‌جای توسعه آبشاری که تا انتها محصول قابل استفاده ندارد، هسته حیاتی انبارداری (<span dir="ltr">US-01</span> تا <span dir="ltr">US-06</span>) در پایان اسپرینت اول به‌صورت یک نسخه آلفای کاملاً کارا تحویل و دمو می‌شود.
* **تفکیک <span dir="ltr">Verification</span> و <span dir="ltr">Validation</span>:** در طول اسپرینت با تست‌های واحد/یکپارچه‌سازی و بازبینی معماری مطمئن می‌شویم *«محصول را درست می‌سازیم»* (<span dir="ltr">Verification</span>) و در جلسه دمو با کارفرما مطمئن می‌شویم *«محصول درستی می‌سازیم»* (<span dir="ltr">Validation</span>).
* **چابکی منضبط (<span dir="ltr">Agility ≠ شتاب‌زدگی</span>):** سرعت اجرا هرگز به بهای نقض معماری لایه‌ای بسته، حذف مدل‌سازی <span dir="ltr">UML</span>، حذف تست‌ها یا افت کیفیت <span dir="ltr">UI/UX</span> تمام نمی‌شود.

---

## ۲. قوانین و ساختار تیم اسکرام

مطابق اصول اسکرام، **در تیم اسکرام هیچ سلسله‌مراتب دستوری وجود ندارد و هر سه نقش اسکرام از نظر فرآیندی هم‌تراز هستند**:

1. **مالک محصول (<span dir="ltr">Product Owner</span>):** حفظ چشم‌انداز و جهت‌گیری محصول، اولویت‌بندی بک‌لاگ و پذیرش استوری‌ها در دمو.
2. **اسکرام مستر (<span dir="ltr">Scrum Master</span>):** رهبر خدمت‌گزار (<span dir="ltr">Servant Leader</span>)، تسهیل مراسم اسکرام، ترویج و نگهبانی از اصول اسکرام و حذف موانع تیم.
3. **تیم توسعه (<span dir="ltr">Development Team</span>):** خودسازمان‌ده؛ دارای اختیار تخمین <span dir="ltr">Story Points</span>، پذیرش یا رد برآورد، تعهد به بک‌لاگ اسپرینت و پیاده‌سازی محصول.

---

## ۳. نگاشت خط تولید نرم‌افزار (<span dir="ltr">Software Production Line</span>) به اعضای تیم

بر اساس مدل ۶ مرحله‌ای خط تولید نرم‌افزار (<span dir="ltr">Plan, Analysis, Design, Implementation, Test, Deploy/Maintain</span>)، مسئولیت‌های دو عضو تیم به شکل زیر تقسیم شده‌اند:

| عضو تیم | نقش‌های اسکرام | نقش‌ها در ۶ مرحله خط تولید نرم‌افزار (<span dir="ltr">SDLC</span>) | حوزه‌های تحویل کلیدی |
| :--- | :--- | :--- | :--- |
| **اشکان ارشدی** | • مالک محصول (<span dir="ltr">PO</span>)<br>• عضو تیم توسعه | **۱. برنامه‌ریزی (<span dir="ltr">Plan</span>):** Product Owner<br>**۲. تحلیل (<span dir="ltr">Analysis</span>):** Software Architect<br>**۳. طراحی (<span dir="ltr">Design</span>):** Technical Designer<br>**۴. پیاده‌سازی (<span dir="ltr">Implementation</span>):** Backend Developer<br>**۵. تست (<span dir="ltr">Test</span>):** Test Developer (Backend V&V)<br>**۶. استقرار (<span dir="ltr">Deploy/Maintain</span>):** DevOps / Server Setup | • مصاحبه با کارفرما، اولویت‌بندی بک‌لاگ و تایید <span dir="ltr">Acceptance Criteria</span><br>• مدل‌سازی <span dir="ltr">UML</span> فصل ۳ (<span dir="ltr">MOPS, MOSS, MOAS</span>) و معماری لایه‌ای بسته<br>• پیاده‌سازی Express، <span dir="ltr">SQLite WAL</span>، زنجیره <span dir="ltr">JWT/RBAC</span>، منطق دو کد یکتا، تراکنش اتمیک و تست‌های خودکار API |
| **پویا دهقانی** | • اسکرام مستر (<span dir="ltr">SM</span>)<br>• عضو تیم توسعه | **۱. برنامه‌ریزی (<span dir="ltr">Plan</span>):** Scrum Master<br>**۲. تحلیل (<span dir="ltr">Analysis</span>):** Project Coordinator<br>**۳. طراحی (<span dir="ltr">Design</span>):** UI/UX Designer<br>**۴. پیاده‌سازی (<span dir="ltr">Implementation</span>):** Frontend Developer<br>**۵. تست (<span dir="ltr">Test</span>):** QA Engineer (UI/UX & Mobile QA)<br>**۶. استقرار (<span dir="ltr">Deploy/Maintain</span>):** Client PWA Packaging | • تسهیل مراسم اسکرام، نگهداری بورد ۵ ستونه، <span dir="ltr">Velocity/Burndown</span> و نظارت بر <span dir="ltr">DoD</span><br>• طراحی دیزاین سیستم (<span dir="ltr">Atomic Design</span>، گرید ۸ نقطه‌ای، <span dir="ltr">WCAG AA</span>) و جریان کاربر<br>• پیاده‌سازی فرانت‌اند <span dir="ltr">Mobile-First RTL</span>، اسکن دوربین و <span dir="ltr">Tesseract.js Web Worker</span> و اجرای <span dir="ltr">Design QA</span> روی موبایل واقعی |

---

## ۴. قانون مدیریت تعارض نقش‌ها («کلاه دوگانه») و کنترل محدوده

* **تفکیک «چه چیزی (<span dir="ltr">What</span>)» از «چگونه (<span dir="ltr">How</span>)»:** چیستی و اولویت استوری‌ها توسط **اشکان (PO)** مشخص می‌شود، اما تخمین امتیاز، شکستن تسک‌های فنی و روش اجرا توسط کل تیم توسعه به‌صورت مشترک در <span dir="ltr">Sprint Planning</span> تصمیم‌گیری می‌شود.
* **بازبینی متقابل:** خروجی فنی هر عضو (چه بک‌اند و چه فرانت‌اند) باید از نظر انطباق با <span dir="ltr">Acceptance Criteria</span> و دروازه‌های ۵گانه <span dir="ltr">DoD</span> توسط عضو دیگر بازبینی شود.
* **جلوگیری از <span dir="ltr">Scope Creep</span>:** هیچ تسک یا استوری جدیدی در میانه اسپرینت به بورد اضافه نمی‌شود، مگر با حذف یا تعویض کار هم‌وزن و با اطلاع هر دو نقش <span dir="ltr">PO</span> و <span dir="ltr">SM</span>.

</div>
