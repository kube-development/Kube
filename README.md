<div dir="rtl" align="right">

# 📦 Kube

### سامانه هوشمند مدیریت، رهگیری یکتا و نگهداری انبار لوازم خانگی

<p dir="rtl" align="center">
  <strong>دیجیتال‌سازی کامل فرآیندهای ورود (بارنامه) و خروج (حواله) با اسکن موبایلی (بارکد / OCR) و لاگ لحظه‌ای</strong>
</p>

<p dir="rtl" align="right">
  <code>Status: Sprint 1 (Alpha MVP)</code> ·
  <code>Methodology: Agile / Scrum</code> ·
  <code>Architecture: Closed Layered</code> ·
  <code>Stack: Node.js · Express · SQLite · Tesseract.js</code> ·
  <code>Design: Mobile-First | RTL</code> ·
  <code>Accessibility: WCAG AA</code> ·
  <code>University: SUTECH</code>
</p>

---

<details dir="rtl" open>
  <summary><b>📑 فهرست مطالب (Table of Contents)</b></summary>
  <ol dir="rtl">
    <li>درباره پروژه و چالش واقعی</li>
    <li>چشم‌انداز، ماموریت و اهداف</li>
    <li>جریان کاری و معماری سیستم</li>
    <li>پیش‌نمایش رابط کاربری</li>
    <li>ساختار مخزن و فهرست مستندات</li>
    <li>تیم توسعه و شناسنامه دانشگاهی</li>
  </ol>
</details>

---

## 📖 درباره پروژه

**Kube** یک سامانه وب واکنش‌گرا (**Mobile-First**) برای مدیریت دقیق و لحظه‌ای انبارهای لوازم خانگی (یخچال، اجاق گاز، جاروبرقی و...) است. این سامانه در چارچوب درس **مهندسی نرم‌افزار** دانشگاه صنعتی شیراز و بر اساس **مصاحبه باز (Open Interview)** با کارفرمای واقعی (آقای علی ارشدی، مدیر انبار) طراحی و پیاده‌سازی می‌شود.

**مسئله اصلی که Kube حل می‌کند:** در فرآیند سنتی، ثبت ورود (بارنامه) و خروج (حواله) اقلام به‌صورت دفتری انجام می‌شود و نبود ثبت دقیق **کد رهگیری و شماره سریال منحصربه‌فرد** هر کالا باعث خطای انسانی، مغایرت موجودی و خطر مفقود شدن کالا می‌گردد.

### 🔍 مقایسه وضعیت فعلی با راه‌حل Kube

| محور | ❌ فرآیند سنتی فعلی | ✅ راه‌حل سامانه Kube |
| ---: | ---: | ---: |
| **ثبت اسناد** | ثبت دفتری و کاغذی (نرم‌افزار «سامان» صرفاً برای جابه‌جایی اولیه حواله) | ثبت کاملاً دیجیتال، یکپارچه و قابل دسترس در هر زمان و مکان |
| **رهگیری کالا** | نبود ثبت دقیق کد یکتا؛ ریسک مغایرت و مفقودی | ثبت اجباری **کد رهگیری و شماره سریال یکتا** با جلوگیری خودکار از ثبت تکراری |
| **سرعت عملیات** | تایپ دستی کدهای طولانی و مستعد خطای انسانی | **اسکن موبایلی و استخراج متن OCR (Tesseract.js)** با بازبینی و تایید دستی |
| **شفافیت و لاگ** | نبود تاریخچه دقیق از زمان ورود و خروج هر قلم | ثبت خودکار **لاگ لحظه‌ای (Live)** با تاریخ و ساعت دقیق سیستم |
| **کنترل و گزارش** | مدیریت متمرکز بدون تفکیک نقش و نبود گزارش سریع | تفکیک سطوح دسترسی (مدیر / انباردار — RBAC)، هشدار موجودی و خروجی اکسل |

---

## 🎯 چشم‌انداز، ماموریت و اهداف

**🔭 چشم‌انداز (Vision):**
تبدیل مدیریت سنتی و کاغذی انبار لوازم خانگی به یک سامانه دیجیتال، شفاف و مبتنی بر رهگیری دقیق، که خطای انسانی را به حداقل رسانده و کنترل لحظه‌ای و کامل موجودی را در هر زمان و مکان برای مدیران فراهم کند.

**🚀 بیانیه ماموریت (Mission Statement):**
یک سامانه وب واکنش‌گرا (**Mobile-First**) و کاربرپسند برای انبارهای لوازم خانگی که به مدیران و کارمندان انبار اجازه می‌دهد ورود (بارنامه) و خروج (حواله) کالاها را همراه با دو کد یکتا (کد رهگیری و شماره سریال)، اسکن موبایلی (بارکد/OCR) و ثبت دقیق تاریخ و ساعت مدیریت کرده و به گزارش‌های لحظه‌ای و هشدارهای موجودی دسترسی داشته باشند.

### 📌 اهداف کلیدی (Goals)

1. **حذف ثبت‌های کاغذی** و جلوگیری از مفقودی یا مغایرت کالاها از طریق ثبت دو کد یکتا (کد رهگیری و شماره سریال).
2. **افزایش سرعت عملیات انبارداری** با قابلیت اسکن بارکد و استخراج متن OCR توسط دوربین گوشی موبایل.
3. **ایجاد شفافیت کامل** با ثبت لاگ تاریخ و ساعت دقیق تمامی تراکنش‌های ورود و خروج.
4. **تفکیک وظایف تیم انبار** از طریق سطوح دسترسی مجزا (مدیر انبار و انباردار).
5. **فراهم کردن ابزارهای تصمیم‌گیری** شامل جستجوی پیشرفته، هشدار اتمام موجودی و خروجی اکسل.

---

## 🏗️ جریان کاری و معماری سیستم

معماری پروژه بر پایه **معماری لایه‌ای بسته (Closed Layered Architecture)**، اصول **SOLID**، الگوهای طراحی (**Chain of Responsibility**، **Adapter**، **Factory Method**) و طراحی **Mobile-First / RTL** (مبتنی بر گرید ۸ نقطه‌ای، Atomic Design و استاندارد دسترس‌پذیری **WCAG AA**) استوار است.

### نمودار جریان عملیات ورود و خروج کالا

<div dir="rtl">

```mermaid
flowchart TD
    A["📱 انباردار / مدیر"] --> B{"نوع عملیات"}
    B -->|"ورود کالا - بارنامه"| C["📷 اسکن OCR / ورود کد رهگیری و سریال"]
    B -->|"خروج کالا - حواله"| D["📷 اسکن OCR / تطبیق کد رهگیری و سریال"]
    C --> E{"بررسی یکتایی دو کد"}
    E -->|"تکراری"| F["⚠️ خطای تعارض ۴۰۹"]
    E -->|"جدید"| G["✅ افزایش موجودی<br/>+ ثبت قلم و لاگ زمانی"]
    D --> H{"بررسی موجودی و تطابق کدها"}
    H -->|"ناموجود / عدم تطابق"| I["❌ خطای عدم موجودی یا تعارض"]
    H -->|"موجود و منطبق"| J["✅ تغییر وضعیت به خارج‌شده<br/>+ کسر موجودی + ثبت لاگ"]
    G --> K[("🗄️ پایگاه داده SQLite و داشبورد Live")]
    J --> K
```

</div>

---

## 📸 پیش‌نمایش رابط کاربری

پس از تکمیل طراحی UI و پیاده‌سازی نسخه آلفا (پایان اسپرینت اول)، تصاویر واقعی محیط موبایل و دسکتاپ سامانه در این بخش قرار می‌گیرند.

| نمای موبایل (اسکن OCR و ثبت سریع) | نمای دسکتاپ (موجودی لحظه‌ای و لاگ) |
| ---: | ---: |
| *(در حال توسعه — اسپرینت ۱)* | *(در حال توسعه — اسپرینت ۱)* |

---

## 📂 ساختار مخزن و فهرست مستندات

تمامی مستندات مهندسی نرم‌افزار، بک‌لاگ‌ها، مصنوعات اسکرام و مدل‌های UML فصل سوم در پوشه `documentation/` سازمان‌دهی شده‌اند:

<div dir="ltr" align="left">

```text
Kube/
├── documentation/
│   ├── 01-inception-and-research/
│   │   ├── vision-mission-and-interview.md       # چشم‌انداز، ماموریت و خلاصه مصاحبه
│   │   ├── user-personas.md                      # پرسوناهای کاربری (A03 مدیر، A04 انباردار)
│   │   ├── scope-and-risk-management.md          # محدوده آلفا/بتا، تریاژ و ماتریس ریسک
│   │   └── competitor-research.md                # تحلیل رقبا و روش سنتی موجود
│   ├── 02-requirements-and-backlog/
│   │   ├── product-backlog.md                    # بک‌لاگ محصول (US-01 تا US-11 با معیار INVEST)
│   │   └── actors-and-use-cases.md               # کاتالوگ بازیگران (A01-A08) و مشخصات Use Case
│   ├── 03-scrum-and-sprints/
│   │   ├── process-model-and-roles.md            # مدل فرآیند، خط تولید نرم‌افزار و نقش‌ها
│   │   ├── definition-of-done.md                 # معیار اتمام (چهارچوب استاندارد DoD و ۵ گیت کیوب)
│   │   ├── release-plan.md                       # نقشه انتشار آلفا (v1.0-alpha) و بتا (v1.0-beta)
│   │   ├── sprint-1-backlog.md                   # خلاصه بک‌لاگ و تسک‌های فنی اسپرینت ۱
│   │   └── sprint-01/
│   │       ├── sprint-planning.md                # معیارهای پذیرش (Given/When/Then) اسپرینت ۱
│   │       ├── scrum-board-and-velocity.md       # بورد ۵ ستونه، Velocity و Burndown
│   │       └── ceremonies-log.md                 # گزارش Daily Standup، Demo و Retrospective
│   ├── 04-ui-ux-and-design-system/
│   │   ├── design-system-wiki/
│   │   │   └── foundations-and-tokens.md         # توکن‌های رنگ، تایپوگرافی، گرید ۸ نقطه‌ای و سایه‌ها
│   │   ├── user-flows.md                         # جریان طلایی و مسیرهای فرعی کاربر
│   │   └── ui-architecture-and-components.md     # Atomic Design، Thumb Zones و چک‌لیست Mobile QA
│   ├── 05-architecture-and-modeling/
│   │   ├── README.md                             # فهرست مدل‌های طراحی و معماری
│   │   ├── architecture-overview-and-adr.md      # معماری لایه‌ای بسته، SOLID/GoF، ۷ مغالطه و ADRها
│   │   ├── database-and-api-contract.md          # اسکیمای SQLite WAL، قرارداد REST API و ماژول OCR
│   │   └── pdfs/                                 # ۶ سند رسمی UML فصل سوم (MOPS, MOSS, MOAS)
│   └── 06-verification-validation-and-ops/
│       └── test-strategy-and-v-and-v.md          # استراتژی V&V و ماتریس تست‌های آلفا
├── backend/                                      # هسته لایه‌ای بسته Express + SQLite WAL (تست‌شده)
├── frontend/                                     # (در نوبت پیاده‌سازی — اسپرینت ۱)
├── .gitignore
└── README.md                                     # صفحه اصلی مخزن (همین فایل)
```

</div>

### 🔗 دسترسی سریع به مستندات پروژه

| فاز پروژه | مستندات |
| ---: | :--- |
| **فاز ۱: شناخت و پژوهش** | [چشم‌انداز و مصاحبه](./documentation/01-inception-and-research/vision-mission-and-interview.md) · [پرسوناها](./documentation/01-inception-and-research/user-personas.md) · [محدوده و ریسک](./documentation/01-inception-and-research/scope-and-risk-management.md) · [تحلیل رقبا](./documentation/01-inception-and-research/competitor-research.md) |
| **فاز ۲: نیازمندی‌ها و MOPS** | [بک‌لاگ محصول](./documentation/02-requirements-and-backlog/product-backlog.md) · [بازیگران و Use Caseها](./documentation/02-requirements-and-backlog/actors-and-use-cases.md) |
| **فاز ۳: اسکرام و اسپرینت ۱** | [فرآیند و نقش‌ها](./documentation/03-scrum-and-sprints/process-model-and-roles.md) · [معیار اتمام (DoD)](./documentation/03-scrum-and-sprints/definition-of-done.md) · [نقشه انتشار](./documentation/03-scrum-and-sprints/release-plan.md) · [بک‌لاگ اسپرینت ۱](./documentation/03-scrum-and-sprints/sprint-1-backlog.md) · [برنامه‌ریزی و AC](./documentation/03-scrum-and-sprints/sprint-01/sprint-planning.md) · [بورد و Velocity](./documentation/03-scrum-and-sprints/sprint-01/scrum-board-and-velocity.md) · [مراسم اسپرینت](./documentation/03-scrum-and-sprints/sprint-01/ceremonies-log.md) |
| **فاز ۴: دیزاین سیستم و UI/UX** | [توکن‌های دیزاین سیستم](./documentation/04-ui-ux-and-design-system/design-system-wiki/foundations-and-tokens.md) · [جریان‌های کاربری](./documentation/04-ui-ux-and-design-system/user-flows.md) · [کامپوننت‌ها و Mobile QA](./documentation/04-ui-ux-and-design-system/ui-architecture-and-components.md) |
| **فاز ۵: معماری و فصل ۳ (MOSS/MOAS)** | [فهرست معماری و PDFهای فصل ۳](./documentation/05-architecture-and-modeling/README.md) · [معماری لایه‌ای، ۷ مغالطه و ADR](./documentation/05-architecture-and-modeling/architecture-overview-and-adr.md) · [قرارداد DB و API](./documentation/05-architecture-and-modeling/database-and-api-contract.md) |
| **فاز ۶: تست و اعتبارسنجی (V&V)** | [استراتژی تست و ماتریس V&V](./documentation/06-verification-validation-and-ops/test-strategy-and-v-and-v.md) |

---

## 👥 تیم توسعه و شناسنامه دانشگاهی

### اعضای تیم و نقش‌ها

| عضو تیم | نقش‌های اسکرام و محصول | نقش‌های فنی و طراحی |
| ---: | ---: | ---: |
| **اشکان ارشدی** | مالک محصول (Product Owner) | توسعه‌دهنده بک‌اند (Backend Developer) و طراح فنی |
| **پویا دهقانی** | اسکرام مستر (Scrum Master) | توسعه‌دهنده فرانت‌اند (Frontend Developer) و طراح UI/UX |

### شناسنامه پروژه دانشگاهی

| عنوان | جزئیات |
| ---: | ---: |
| **دانشگاه** | دانشگاه صنعتی شیراز (Shiraz University of Technology) |
| **نام درس** | مهندسی نرم‌افزار |
| **استاد درس** | دکتر علی سامانی‌پور |
| **کارفرما** | آقای علی ارشدی (مدیر انبار لوازم خانگی) |

</div>