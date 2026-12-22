<div dir="rtl">

# 🎨 پایه‌های طراحی و توکن‌های دیزاین سیستم — کیوب (<span dir="ltr">Foundations & Tokens</span>)

> **فاز مستندسازی:** فاز ۴ — ویکی زنده دیزاین سیستم (<span dir="ltr">Design System Wiki — Source of Truth</span>)  
> **اصول طراحی:** <span dir="ltr">8-Point Grid, HSB Color Rules, WCAG AA, Typography Scale, Shadows & Code-Only Wiki</span>  
> **نسخه:** `v1.1` (همگام با فصل ۳ و الزامات آلفا)

---

## ۱. حاکمیت ویکی دیزاین سیستم

* **قاعده <span dir="ltr">Code-Only Wiki</span>:** دیزاین سیستم کیوب به جای CMS در قالب مستندات کد/مارک‌داون نسخه‌بندی‌شده داخل مخزن گیت نگهداری می‌شود.
* **فرآیند به‌روزرسانی:** هر تغییر در توکن‌ها یا کامپوننت‌ها با بازبینی مشترک طراح/توسعه‌دهنده فرانت‌اند (**پویا**) و مالک محصول (**اشکان**) از طریق کامیت استاندارد در گیت ثبت می‌شود.

---

## ۲. پالت رنگ «لجستیک تمیز» و قوانین رنگ

* **قانون توازن `۶۰ / ۳۰ / ۱۰`:** ۶۰٪ سطح اصلی صفحه (`bg/page` و `bg/card`)، ۳۰٪ سطوح ثانویه و کادرها (`bg/secondary` و `border/default`)، و ۱۰٪ رنگ برند و دکمه اقدام اصلی (`brand/primary`).
* **ممنوعیت مطلق مشکی خالص (`#000000`):** در متن، پس‌زمینه و سایه هرگز از `#000000` استفاده نمی‌شود؛ تمام رنگ‌های تیره از سرمه‌ای/خاکستری هماهنگ با رنگ برند مشتق شده‌اند.
* **دسترس‌پذیری <span dir="ltr">WCAG AA</span>:** تمام ترکیب‌های متنی حداقل کنتراست **`4.5:1`** را تامین می‌کنند؛ از خاکستری روشن برای متن یا آیکون‌های ضروری و از جفت‌های ناسازگار (آبی/قرمز، سبز/قرمز چسبیده به هم) پرهیز می‌شود.

| نام توکن (<span dir="ltr">Design Token</span>) | تم روشن (<span dir="ltr">Light</span>) | تم تیره (<span dir="ltr">Dark</span>) | نقش در رابط کاربری |
| :--- | :---: | :---: | :--- |
| <span dir="ltr"><code>bg/page</code></span> | <span dir="ltr"><code>#F8FAFC</code></span> | <span dir="ltr"><code>#151921</code></span> | پس‌زمینه اصلی صفحه (۶۰٪) |
| <span dir="ltr"><code>bg/card</code></span> | <span dir="ltr"><code>#FFFFFF</code></span> | <span dir="ltr"><code>#1E2430</code></span> | پس‌زمینه کارت‌ها، جداول و مودال‌ها |
| <span dir="ltr"><code>bg/secondary</code></span> | <span dir="ltr"><code>#F1F5F9</code></span> | <span dir="ltr"><code>#262E3D</code></span> | سطوح ملایم و ثانویه (۳۰٪) |
| <span dir="ltr"><code>border/default</code></span> | <span dir="ltr"><code>#CBD5E1</code></span> | <span dir="ltr"><code>#334155</code></span> | خطوط جداکننده و کادرها (<span dir="ltr">Borders</span>) |
| <span dir="ltr"><code>text/primary</code></span> | <span dir="ltr"><code>#1E293B</code></span> | <span dir="ltr"><code>#F1F5F9</code></span> | رنگ متن اصلی (کنتراست بالای ۱۳:۱) |
| <span dir="ltr"><code>text/secondary</code></span> | <span dir="ltr"><code>#475569</code></span> | <span dir="ltr"><code>#94A3B8</code></span> | رنگ متن فرعی، زیرعنوان‌ها و توضیحات |
| <span dir="ltr"><code>brand/primary</code></span> | <span dir="ltr"><code>#1D4ED8</code></span> | <span dir="ltr"><code>#2563EB</code></span> | دکمه اقدام اصلی (<span dir="ltr">Primary CTA</span> — ۱۰٪) |
| <span dir="ltr"><code>brand/primary-hover</code></span> | <span dir="ltr"><code>#1E40AF</code></span> | <span dir="ltr"><code>#1D4ED8</code></span> | حالت <span dir="ltr">Hover</span> دکمه اصلی |
| <span dir="ltr"><code>brand/on-primary</code></span> | <span dir="ltr"><code>#FFFFFF</code></span> | <span dir="ltr"><code>#FFFFFF</code></span> | رنگ متن روی دکمه اقدام اصلی |
| <span dir="ltr"><code>brand/active-accent</code></span> | <span dir="ltr"><code>#1D4ED8</code></span> | <span dir="ltr"><code>#60A5FA</code></span> | رنگ آیکون‌ها و لینک‌های فعال |
| <span dir="ltr"><code>status/success</code></span> | <span dir="ltr"><code>#15803D</code> / <code>#DCFCE7</code></span> | <span dir="ltr"><code>#4ADE80</code> / <code>#143322</code></span> | وضعیت موفقیت و ثبت ورود/بارنامه |
| <span dir="ltr"><code>status/warning</code></span> | <span dir="ltr"><code>#B45309</code> / <code>#FEF3C7</code></span> | <span dir="ltr"><code>#FBBF24</code> / <code>#362812</code></span> | وضعیت هشدار و ثبت خروج/حواله |
| <span dir="ltr"><code>status/error</code></span> | <span dir="ltr"><code>#B91C1C</code> / <code>#FEE2E2</code></span> | <span dir="ltr"><code>#F87171</code> / <code>#3B1A1E</code></span> | وضعیت خطا، `409` کد تکراری و `403` |

---

## ۳. نظام تایپوگرافی

* **محدودیت تعداد فونت (<span dir="ltr">Type Budget</span>):** کل سامانه منحصراً از **۲ فونت رایگان <span dir="ltr">Google Fonts</span>** استفاده می‌کند: `Vazirmatn` برای متون فارسی (`RTL`) و `JetBrains Mono` برای کدهای رهگیری، شماره سریال و شماره اسناد (`LTR`).
* **فونت‌ها و ترازبندی ممنوع:** استفاده از `Tahoma`، `Arial`، `Courier`، `Times New Roman`، `Verdana`، `Calibri` و **متن <span dir="ltr">Justified</span>** و وزن `Light` در سایزهای کوچک **اکیداً ممنوع** است.
* **مقیاس خوانایی و طول خط:** حداقل سایز متن بدنه و فیلدهای ورودی در موبایل `16px` است (`16pt Android / 18pt WCAG`)؛ طول سطر در موبایل بین `30` تا `50` کاراکتر و در دسکتاپ بین `6` تا `9` کلمه (حداکثر ۸ ستون از ۱۲ ستون) کنترل می‌شود.

| استایل دیزاین سیستم | تگ / نقش <span dir="ltr">CSS</span> | فونت | وزن | سایز / ارتفاع خط | کاربرد و جهت |
| :--- | :---: | :--- | :--- | :---: | :--- |
| <span dir="ltr"><code>Heading/H1</code></span> | `h1` | <span dir="ltr">Vazirmatn</span> | <span dir="ltr">Bold (700)</span> | <span dir="ltr">28px / 40px</span> | سرتیتر اصلی صفحه (<span dir="ltr">RTL</span>) |
| <span dir="ltr"><code>Heading/H2</code></span> | `h2` | <span dir="ltr">Vazirmatn</span> | <span dir="ltr">Bold (700)</span> | <span dir="ltr">20px / 28px</span> | تیتر کارت‌ها و بخش‌ها (<span dir="ltr">RTL</span>) |
| <span dir="ltr"><code>Body/Regular</code></span> | `p`, `input` | <span dir="ltr">Vazirmatn</span> | <span dir="ltr">Regular (400)</span> | <span dir="ltr">16px / 24px</span> | متن بدنه و فیلدهای ورودی (<span dir="ltr">RTL</span>) |
| <span dir="ltr"><code>Body/Medium</code></span> | `button`, `strong` | <span dir="ltr">Vazirmatn</span> | <span dir="ltr">Medium (500)</span> | <span dir="ltr">16px / 24px</span> | متن دکمه‌ها و برچسب تاکید (<span dir="ltr">RTL</span>) |
| <span dir="ltr"><code>Body/Subtitle</code></span> | `p.subtitle` | <span dir="ltr">Vazirmatn</span> | <span dir="ltr">Regular (400)</span> | <span dir="ltr">14px / 22px</span> | زیرعنوان‌ها و توضیحات فرم (<span dir="ltr">RTL</span>) |
| <span dir="ltr"><code>Label/Metadata</code></span> | `span` | <span dir="ltr">Vazirmatn</span> | <span dir="ltr">Medium (500)</span> | <span dir="ltr">12px / 16px</span> | برچسب وضعیت و زمان ثبت (<span dir="ltr">RTL</span>) |
| <span dir="ltr"><code>Code/Mono-16</code></span> | `input.code` | <span dir="ltr">JetBrains Mono</span> | <span dir="ltr">Medium (500)</span> | <span dir="ltr">16px / 24px</span> | فیلد شماره سریال و کد رهگیری (<span dir="ltr">LTR</span>) |
| <span dir="ltr"><code>Code/Mono-14</code></span> | `code` | <span dir="ltr">JetBrains Mono</span> | <span dir="ltr">Medium (500)</span> | <span dir="ltr">14px / 20px</span> | کدها و شماره سند در جدول/کارت (<span dir="ltr">LTR</span>) |

---

## ۴. گرید ۸ نقطه‌ای، روش مربع قرمز، سایه و <span dir="ltr">Glassmorphism</span>

| مؤلفه سیستمی | مقدار و قانون مصوب کیوب |
| :--- | :--- |
| **توکن‌های فاصله (<span dir="ltr">8-Point Grid</span>)** | `$grid-base: 8px`, `$grid-small: 16px`, `$grid-medium: 24px`, `$grid-large: 32px`, `$grid-xlarge: 48px` (و `4px` صرفاً در <span dir="ltr">Soft Grid</span>) |
| **گرید موبایل (<span dir="ltr">Mobile-First @1x</span>)** | عرض پایه `390px` — ۴ ستون (<span dir="ltr">Stretch</span>) — `Margin: 16px` — `Gutter: 16px` |
| **گرید دسکتاپ (<span dir="ltr">Desktop Fluid</span>)** | عرض پایه `1440px` — ۱۲ ستون (<span dir="ltr">Stretch</span>) — `Margin: 32px` — `Gutter: 24px` |
| **تراز با <span dir="ltr">Red Square Method</span>** | تمام فاصله‌گذاری‌های عمودی متون از <span dir="ltr"><code>Cap-height</code></span> و <span dir="ltr"><code>Baseline</code></span> محاسبه می‌شوند |
| **گردی گوشه‌ها (<span dir="ltr">Border Radius</span>)** | دکمه‌ها و فیلدهای ورودی (`radius/control`): `8px` · کارت‌ها و مودال‌ها (`radius/card`): `12px` |
| **سایه بیرونی (<span dir="ltr">Outer Shadow</span>)** | روشن: `0 4px 12px rgba(30, 41, 59, 0.08)` · تیره: `0 4px 16px rgba(10, 14, 22, 0.45)` (بدون مشکی خالص؛ بدون <span dir="ltr">Inner Shadow</span> روی کارت و دکمه) |
| **قانون <span dir="ltr">Glassmorphism</span> (در صورت استفاده)** | صرفاً `Object opacity: 100%` + `Fill opacity: 50%` همراه با <span dir="ltr">Backdrop Blur</span> |

</div>
