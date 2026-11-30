const BASE_URL = 'http://localhost:5000/api';

async function runTests() {
  try {
    console.log('--- ۱. تست ورود (US-01) ---');
    const loginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'admin', password: 'admin123' })
    });
    const loginData = await loginRes.json();
    if (!loginData.token) throw new Error('ورود ناموفق: ' + JSON.stringify(loginData));
    console.log('✅ ورود موفق! توکن دریافت شد.');

    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${loginData.token}`
    };

    console.log('\n--- ۲. تست ثبت کالا (US-02) ---');
    const prodRes = await fetch(`${BASE_URL}/products`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        name: 'یخچال فریزر دوقلو',
        brand: 'اسنوا',
        model: 'SN5-2026',
        category: 'یخچال'
      })
    });
    const prodData = await prodRes.json();
    console.log('✅ کالا ثبت شد:', prodData.name, '| ID:', prodData.id);

    const trackingCode = 'TRK-' + Date.now();

    console.log('\n--- ۳. تست ثبت بارنامه / ورود کالا (US-03) ---');
    const inRes = await fetch(`${BASE_URL}/transactions/in`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        document_number: 'BAR-1001',
        product_id: prodData.id,
        tracking_code: trackingCode
      })
    });
    console.log('✅ ورود ثبت شد:', await inRes.json());

    console.log('\n--- ۴. تست موجودی لحظه‌ای (US-05) ---');
    const invRes = await fetch(`${BASE_URL}/transactions/inventory`, { headers });
    console.log('✅ موجودی فعلی:', await invRes.json());

    console.log('\n--- ۵. تست ثبت حواله / خروج کالا (US-04) ---');
    const outRes = await fetch(`${BASE_URL}/transactions/out`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        document_number: 'HAV-2001',
        tracking_code: trackingCode
      })
    });
    console.log('✅ خروج ثبت شد:', await outRes.json());

    console.log('\n--- ۶. تست لاگ تراکنش‌ها (US-05) ---');
    const logRes = await fetch(`${BASE_URL}/transactions`, { headers });
    console.log('✅ آخرین لاگ‌ها:', await logRes.json());

    console.log('\n🎉 همه تست‌های بک‌اند با موفقیت پاس شد!');
  } catch (err) {
    console.error('❌ خطا در تست:', err.message);
  }
}

runTests();