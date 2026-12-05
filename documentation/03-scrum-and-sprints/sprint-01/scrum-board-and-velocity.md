<div dir="rtl">

# 📊 بورد اسکرام و سرعت هدف اسپرینت اول (<span dir="ltr">Scrum Board &amp; Target Velocity</span>)

> **ابزار مدیریت تسک‌ها:** <span dir="ltr">ClickUp</span>  
> **وضعیت بورد:** ابتدای اسپرینت اول (تمامی استوری‌ها در ستون <span dir="ltr"><code>Sprint Backlog</code></span> قرار دارند و سایر ستون‌ها خالی هستند)

---

## ۱. وضعیت بورد پروژه در ابتدای اسپرینت اول

*(اسکرین‌شات بورد <span dir="ltr">ClickUp</span> در ابتدای اسپرینت اول در این بخش درج می‌گردد)*

<table dir="rtl" width="100%">style="text-align: right;" 
  <thead>
    <tr>
      <th style="text-align: right;" dir="rtl" align="right" width="48%"><span dir="ltr">Sprint Backlog</span></th>
      <th style="text-align: center;" dir="rtl" align="center" width="13%"><span dir="ltr">In Progress</span></th>
      <th style="text-align: center;" dir="rtl" align="center" width="13%"><span dir="ltr">In QA</span></th>
      <th style="text-align: center;" dir="rtl" align="center" width="13%"><span dir="ltr">To Demo</span></th>
      <th style="text-align: center;" dir="rtl" align="center" width="13%"><span dir="ltr">Done</span></th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td dir="rtl" align="right">&rlm;<strong><span dir="ltr">US-01</span>:</strong> ورود به سامانه و احراز هویت (۳ امتیاز)</td>
      <td align="center">—</td>
      <td align="center">—</td>
      <td align="center">—</td>
      <td align="center">—</td>
    </tr>
    <tr>
      <td dir="rtl" align="right">&rlm;<strong><span dir="ltr">US-02</span>:</strong> تعریف و مدیریت کاتالوگ کالاها (۵ امتیاز)</td>
      <td align="center">—</td>
      <td align="center">—</td>
      <td align="center">—</td>
      <td align="center">—</td>
    </tr>
    <tr>
      <td dir="rtl" align="right">&rlm;<strong><span dir="ltr">US-03</span>:</strong> ثبت بارنامه و ورود کالا با دو کد یکتا (۵ امتیاز)</td>
      <td align="center">—</td>
      <td align="center">—</td>
      <td align="center">—</td>
      <td align="center">—</td>
    </tr>
    <tr>
      <td dir="rtl" align="right">&rlm;<strong><span dir="ltr">US-04</span>:</strong> ثبت حواله و خروج کالا با تطبیق کدها (۵ امتیاز)</td>
      <td align="center">—</td>
      <td align="center">—</td>
      <td align="center">—</td>
      <td align="center">—</td>
    </tr>
    <tr>
      <td dir="rtl" align="right">&rlm;<strong><span dir="ltr">US-05</span>:</strong> موجودی لحظه‌ای، جستجو و صفحه‌بندی (۵ امتیاز)</td>
      <td align="center">—</td>
      <td align="center">—</td>
      <td align="center">—</td>
      <td align="center">—</td>
    </tr>
    <tr>
      <td dir="rtl" align="right">&rlm;<strong><span dir="ltr">US-06</span>:</strong> اسکن موبایلی کدها و <span dir="ltr">OCR</span> اسناد (۵ امتیاز)</td>
      <td align="center">—</td>
      <td align="center">—</td>
      <td align="center">—</td>
      <td align="center">—</td>
    </tr>
  </tbody>
</table>

---

## ۲. تعیین سرعت هدف اسپرینت (<span dir="ltr">Target Velocity</span>)

<table dir="rtl" width="100%">
  <thead>
    <tr>
      <th style="text-align: right;" dir="rtl" align="right" width="35%">پارامتر</th>
      <th style="text-align: right;" dir="rtl" align="right" width="65%">مقدار</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td dir="rtl" align="right"><strong>تعداد اعضای تیم توسعه</strong></td>
      <td dir="rtl" align="right">&rlm;۲ نفر (۱ نفر بک‌اند و مالک محصول، ۱ نفر فرانت‌اند، طراحی <span dir="ltr">UI/UX</span> و اسکرام مستر)</td>
    </tr>
    <tr>
      <td dir="rtl" align="right"><strong>مدت زمان اسپرینت اول</strong></td>
      <td dir="rtl" align="right">۱۰ روز</td>
    </tr>
    <tr>
      <td dir="rtl" align="right">&rlm;<strong>مجموع امتیاز تعهدشده (<span dir="ltr">Target Velocity</span>)</strong></td>
      <td dir="rtl" align="right">&rlm;<strong>۲۸ امتیاز (<span dir="ltr">Story Points</span>)</strong></td>
    </tr>
    <tr>
      <td dir="rtl" align="right"><strong>میانگین ظرفیت روزانه کل تیم</strong></td>
      <td dir="rtl" align="right">حدود <strong>۲٫۸ امتیاز در روز</strong></td>
    </tr>
  </tbody>
</table>

### فرمول محاسبه سرعت هدف:
$$3 + 5 + 5 + 5 + 5 + 5 = \mathbf{28\ \text{Story Points}}$$

### توجیه مهندسی ظرفیت:
با توجه به اضافه‌شدن استخراج هوشمند متن بارنامه و حواله (**<span dir="ltr">OCR</span> رایگان مبتنی بر <span dir="ltr">Tesseract.js</span> همراه با بازبینی دستی**) به استوری ششم (<span dir="ltr"><code>US-06</code></span>) و بر اساس ظرفیت زمانی دو عضو تیم در بازه ۱۰ روزه (به‌طور میانگین حدود ۲٫۸ امتیاز در روز برای کل تیم)، سرعت هدف اسپرینت اول برابر با **۲۸ امتیاز** تعیین گردید.

</div>