<div dir="rtl">

# 🗺️ جریان‌های کاربری سامانه — کیوب (<span dir="ltr">User Flows</span>)

> **فاز مستندسازی:** فاز ۴ — طراحی تجربه کاربری (<span dir="ltr">UX Architecture</span>)  
> **ساختار نمودار:** <span dir="ltr">Golden Path & Secondary Paths</span> با تفکیک گره ورود/اقدام، گره تصمیم‌گیری و صفحه نمایش

---

## ۱. مسیر طلایی (<span dir="ltr">The Golden Path</span>) و مسیرهای فرعی عملیات انبار

قرارداد نمادها در فلوچارت‌های زیر:
* **دایره (`((...))`):** نقطه ورود یا اقدام کاربر
* **لوزی (`{...}`):** گره تصمیم‌گیری شرطی
* **مستطیل (`[...]`):** صفحه یا پنجره نمایش (<span dir="ltr">Screen / Modal</span>)

```mermaid
flowchart TD
    Start((شروع برنامه)) --> CheckAuth{"آیا توکن JWT معتبر دارد؟"}
    CheckAuth -->|خیر| LoginScreen["صفحه ورود (UI01-Login)"]
    LoginScreen --> SubmitCreds((ارسال نام کاربری و رمز))
    SubmitCreds --> AuthValid{"اعتبارسنجی موفق (200)؟"}
    AuthValid -->|"خیر (401)"| LoginErr["نمایش خطای احراز هویت در UI01"]
    LoginErr --> LoginScreen
    AuthValid -->|بله| CheckRole{"نقش کاربر چیست؟"}
    CheckAuth -->|بله| CheckRole

    CheckRole -->|"ADMIN (مدیر انبار)"| AdminDash["داشبورد کامل + مدیریت کاتالوگ (UI02/UI03)"]
    CheckRole -->|"CLERK (انباردار)"| ClerkDash["داشبورد عملیاتی کف انبار (UI02)"]

    AdminDash --> ActionChoice((انتخاب عملیات کاربر))
    ClerkDash --> ActionChoice

    ActionChoice -->|"کاتالوگ کالا"| RoleGate{"نقش == ADMIN؟"}
    RoleGate -->|"خیر (403)"| ForbiddenMsg["هشدار عدم مجوز دسترسی"]
    RoleGate -->|بله| CatalogScreen["مدیریت کاتالوگ کالا (UI03-CatalogAdmin)"]

    ActionChoice -->|"موجودی و تاریخچه"| InvScreen["موجودی لحظه‌ای و لاگ‌ها (UI06-InventoryLogs)"]

    ActionChoice -->|"ثبت بارنامه (ورود)"| InboundScreen["فرم ورود کالا (UI04-Inbound)"]
    ActionChoice -->|"ثبت حواله (خروج)"| OutboundScreen["فرم خروج کالا (UI05-Outbound)"]

    InboundScreen --> ScanChoice{"روش ورود اطلاعات؟"}
    OutboundScreen --> ScanChoice

    ScanChoice -->|"ورود دستی"| ManualFill((ورود شماره سند، رهگیری و سریال))
    ScanChoice -->|"اسکن با دوربین"| CamPerm{"مجوز دوربین و کیفیت تصویر مناسب؟"}
    CamPerm -->|خیر| SafeFallback["پیام راهنما + بازگشت امن به ورود دستی"]
    SafeFallback --> ManualFill
    CamPerm -->|بله| OcrRun((پردازش محلی Tesseract.js Web Worker))
    OcrRun --> ReviewModal["پنجره بازبینی و ویرایش دستی OCR (UI07)"]
    ReviewModal --> ConfirmOCR((تایید مقادیر توسط کاربر))
    ConfirmOCR --> ManualFill

    ManualFill --> SubmitTx((ارسال به سرور))
    SubmitTx --> TxResult{"پاسخ سرور؟"}
    TxResult -->|"200 / 201 موفق"| SuccessScreen["نمایش رسید ثبت + به‌روزرسانی موجودی"]
    TxResult -->|"409 تعارض / 404 ناموجود / 400 عدم تطابق"| TxErr["نمایش پیام دقیق خطا بدون ثبت ناقص"]
```

---

## ۲. قواعد طراحی جریان کاربری در انبار کیوب

1. **جداسازی بصری ورود و خروج:** صفحه `UI04-Inbound` با رنگ وضعیت سبز (`status/success`) و صفحه `UI05-Outbound` با رنگ وضعیت نارنجی/هشدار (`status/warning`) متمایز می‌شوند تا در شلوغی انبار اشتباه عملیاتی رخ ندهد.
2. **دسترسی همیشگی به مسیر دستی:** در هر نقطه از جریان `US-06` (`OCR`)، شکست دوربین یا خوانش ناقص هرگز فرم را قفل (`Suspend`) نمی‌کند و کاربر بلافاصله به فیلد دستی دسترسی دارد.
3. **بازبینی پیش از ثبت (<span dir="ltr">Human-in-the-Loop</span>):** پنجره `UI07-ScanReviewModal` واسط الزامی بین موتور `Tesseract.js` و پر کردن فرم است و هیچ داده‌ای خودکار به سرور ارسال نمی‌شود.

</div>
