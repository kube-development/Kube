<div dir="rtl">

# 🧩 معماری رابط کاربری، کامپوننت‌های <span dir="ltr">Atomic Design</span> و <span dir="ltr">Design QA</span>

> **فاز مستندسازی:** فاز ۴ — معماری UI و تحویل به توسعه‌دهنده (<span dir="ltr">Developer Handoff</span>)  
> **اصول طراحی:** <span dir="ltr">Atomic Design</span>، ارگونومی موبایل (<span dir="ltr">Thumb Zones</span>)، ماشین وضعیت فرم‌ها و <span dir="ltr">Design QA</span>

---

## ۱. سلسله‌مراتب <span dir="ltr">Atomic Design</span> و قرارداد نام‌گذاری انگلیسی

مطابق قاعده **نام‌گذاری تمام کامپوننت‌ها و گروه‌ها به زبان انگلیسی** و ساختار ۵ سطحی <span dir="ltr">Atomic Design</span>:

| سطح <span dir="ltr">Atomic Design</span> | نام استاندارد کامپوننت در کد | مسئولیت و مشخصات طراحی |
| :--- | :--- | :--- |
| **<span dir="ltr">Atoms</span>** | <span dir="ltr"><code>CTA / BUTTON / PRIMARY</code></span><br><span dir="ltr"><code>CTA / BUTTON / SECONDARY</code></span><br><span dir="ltr"><code>INPUT / TEXTFIELD / RTL</code></span><br><span dir="ltr"><code>INPUT / CODE-MONO / LTR</code></span><br><span dir="ltr"><code>BADGE / STATUS-IN</code></span> · <span dir="ltr"><code>BADGE / STATUS-OUT</code></span> | • ارتفاع دکمه‌ها و فیلدها حداقل `44px` (`≥ 8pt` مضرب) برای لمس راحت با انگشت شست<br>• فیلدهای سریال و کد رهگیری با فونت `JetBrains Mono` و جهت `LTR`<br>• رعایت کنتراست `WCAG AA` و گوشه‌های `8px` (`radius/control`) |
| **<span dir="ltr">Molecules</span>** | <span dir="ltr"><code>FORM-GROUP / LABELED-INPUT</code></span><br><span dir="ltr"><code>SEARCH-BAR / FILTERED</code></span><br><span dir="ltr"><code>BUTTON-GROUP / SCAN-TRIGGER</code></span><br><span dir="ltr"><code>ALERT / API-FEEDBACK</code></span> | • ترکیب برچسب، فیلد ورودی و پیام خطای صریح فارسی<br>• نوار جستجو برای سریال، کد رهگیری، شماره سند، مدل و رنگ |
| **<span dir="ltr">Organisms</span>** | <span dir="ltr"><code>NAV / MOBILE-THUMB-BAR</code></span><br><span dir="ltr"><code>CARD / INVENTORY-ITEM</code></span><br><span dir="ltr"><code>TABLE / TRANSACTIONS-LOG</code></span><br><span dir="ltr"><code>MODAL / OCR-REVIEW</code></span> | • نوار ناوبری پایینی موبایل مطابق ناحیه سبز دسترس انگشت شست<br>• کارت واکنش‌گرا در موبایل (`390px`) و جدول ۱۲ ستونه در دسکتاپ (`1440px`)<br>• مودال بازبینی خروجی `Tesseract.js` با قابلیت ویرایش فیلد به فیلد |
| **<span dir="ltr">Templates</span>** | <span dir="ltr"><code>LAYOUT / AUTH-SHELL</code></span><br><span dir="ltr"><code>LAYOUT / WAREHOUSE-APP-SHELL</code></span> | • تفکیک چیدمان موبایل تک‌ستونه با منوی پایینی از چیدمان دسکتاپ با ناوبری جانبی راست‌به‌چپ |
| **<span dir="ltr">Pages</span>** | <span dir="ltr"><code>PAGE / LOGIN</code></span> · <span dir="ltr"><code>PAGE / CATALOG-ADMIN</code></span><br><span dir="ltr"><code>PAGE / INBOUND</code></span> · <span dir="ltr"><code>PAGE / OUTBOUND</code></span><br><span dir="ltr"><code>PAGE / INVENTORY-LOGS</code></span> | • نگاشت ۱ به ۱ با صفحات <span dir="ltr"><code>UI01</code></span> تا <span dir="ltr"><code>UI06</code></span> در کاتالوگ بازیگران |

---

## ۲. ارگونومی موبایل و نواحی دسترس انگشت شست (<span dir="ltr">Thumb Zones</span>)

* **ناحیه سبز (دسترس آسان شست در پایین صفحه):** محل قرارگیری نوار ناوبری اصلی (`موجودی`، `ورود کالا`، `خروج کالا`، و در نقش مدیر `کاتالوگ`) و دکمه اصلی ثبت یا اسکن دوربین (`Mobile-First` یک‌دستی در راهرو انبار).
* **ناحیه قرمز (بالای صفحه):** صرفاً برای عنوان صفحه، نشانگر نقش کاربر (`مدیر / انباردار`)، تغییر تم روشن/تیره و دکمه خروج؛ هیچ اقدام پرتکراری در گوشه بالای صفحه قرار نمی‌گیرد.

---

## ۳. ماشین وضعیت فرم‌ها و حالات رابط کاربری (<span dir="ltr">Form State Machine</span>)

مطابق نمودار ماشین وضعیت `<<boundary>>` در طراحی شیءگرا، هر فرم عملیاتی کیوب (`Login`, `Product`, `Inbound`, `Outbound`) باید این چرخه را پوشش دهد:
1. **`Created / Loading (Skeleton)`:** بارگذاری اولیه داده‌ها بدون پرش بصری.
2. **`Displaying / Entering`:** اعتبارسنجی لحظه‌ای ساختار ورودی‌ها (پر بودن فیلد، فرمت شماره سند و کدها).
3. **`Locked (Submitting)`:** قفل شدن دکمه ثبت هنگام ارسال درخواست به سرور برای جلوگیری از ثبت تکراری (Double Submit).
4. **`Unlocked (Success)` / `Empty`:** نمایش پیام موفقیت (`200/201`)، باز شدن فرم برای ثبت بعدی، یا نمایش وضعیت خالی معنادار در جدول‌های بدون رکورد.
5. **`Corrupt → Refreshed / Manual Fallback`:** در خطاهای `400/401/403/404/409` یا خطای شبکه/دوربین، پیام خطا دقیقاً نمایش داده شده و فرم به حالت قابل اصلاح یا ورود دستی بازمی‌گردد.

---

## ۴. قواعد کیفی محتوا و چک‌لیست <span dir="ltr">Design QA</span>

* **الزام داده واقعی دامنه (ممنوعیت <span dir="ltr">Lorem Ipsum</span>):** در تمام نمونه‌ها، دموها و وضعیت‌های تست، صرفاً از اقلام واقعی لوازم خانگی استفاده شود (مانند *یخچال سایدبای‌ساید اسنوا مدل SN8 نقره‌ای تیتانیوم*، *ماشین لباسشویی ۹ کیلویی پاکشوما WT-901 سفید*، *اجاق گاز صفحه‌ای اخوان*).
* **قانون آزمایش کاربری:** آزمایش کاربر نهایی منحصراً روی رابط تعاملی واقعی (<span dir="ltr">Hi-Fi / Coded</span>) انجام می‌شود و نه وایرفریم <span dir="ltr">Lo-Fi</span>.
* **چک‌لیست <span dir="ltr">Design QA</span> روی گوشی واقعی:**
  - [ ] تست واقعی باز کردن دوربین (`MediaDevices`) و `Tesseract.js Web Worker` روی مرورگر موبایل
  - [ ] بررسی نبود اسکرول افقی در عرض `390px` و حفظ فاصله‌های مضرب `8px`
  - [ ] بررسی خوانایی کدهای `JetBrains Mono` (`16px` در فرم‌ها) و رعایت کنتراست در محیط پرنور/کم‌نور انبار در هر دو تم روشن و تیره

</div>
