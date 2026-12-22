const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const { DatabaseConnection } = require('../../db/database');
const { createApp } = require('../../app');

describe('Kube Backend API Integration & V&V Suite (TC-01 to TC-13)', () => {
  let tmpDir;
  let db;
  let server;
  let baseUrl;
  let adminToken;
  let clerkToken;
  let fridgeId;
  let washerId;

  before(async () => {
    process.env.JWT_SECRET = 'integration_test_secret_key';
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kube-backend-test-'));
    const dbFile = path.join(tmpDir, 'test-kube.db');

    db = new DatabaseConnection(dbFile);
    await db.init();

    const app = createApp({
      db,
      getJwtSecret: () => process.env.JWT_SECRET
    });

    await new Promise((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const addr = server.address();
        baseUrl = `http://127.0.0.1:${addr.port}`;
        resolve();
      });
    });
  });

  after(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    if (db) {
      await db.close();
    }
    if (tmpDir && fs.existsSync(tmpDir)) {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  async function api(route, { method = 'GET', token = null, body = undefined } = {}) {
    const headers = {};
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    if (token) headers.Authorization = `Bearer ${token}`;
    const res = await fetch(`${baseUrl}${route}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined
    });
    const data = await res.json();
    return { status: res.status, data };
  }

  it('Health endpoints return 200 OK', async () => {
    const root = await api('/');
    assert.equal(root.status, 200);
    assert.equal(root.data.status, 'ok');

    const health = await api('/api/health');
    assert.equal(health.status, 200);
    assert.equal(health.data.status, 'ok');
  });

  it('TC-01 & TC-02: Login succeeds for seeded ADMIN & CLERK (200) and rejects bad credentials/no token (401)', async () => {
    const badLogin = await api('/api/auth/login', {
      method: 'POST',
      body: { username: 'admin', password: 'wrong_password' }
    });
    assert.equal(badLogin.status, 401);

    const noToken = await api('/api/products');
    assert.equal(noToken.status, 401);

    const adminLogin = await api('/api/auth/login', {
      method: 'POST',
      body: { username: 'admin', password: 'admin123' }
    });
    assert.equal(adminLogin.status, 200);
    assert.equal(adminLogin.data.user.role, 'ADMIN');
    adminToken = adminLogin.data.token;

    const clerkLogin = await api('/api/auth/login', {
      method: 'POST',
      body: { username: 'clerk', password: 'clerk123' }
    });
    assert.equal(clerkLogin.status, 200);
    assert.equal(clerkLogin.data.user.role, 'CLERK');
    clerkToken = clerkLogin.data.token;

    const logoutRes = await api('/api/auth/logout', { method: 'POST', token: clerkToken });
    assert.equal(logoutRes.status, 200);
  });

  it('TC-03, TC-04 & TC-05: RBAC blocks CLERK catalog mutations (403) while ADMIN creates & prevents duplicates (409)', async () => {
    const cats = await api('/api/categories', { token: adminToken });
    assert.equal(cats.status, 200);
    assert.ok(cats.data.length >= 2);
    const fridgeCatId = cats.data[0].id;
    const washerCatId = cats.data[1].id;

    // CLERK cannot mutate catalog (403 Forbidden)
    const clerkCreate = await api('/api/products', {
      method: 'POST',
      token: clerkToken,
      body: {
        name: 'یخچال سایدبای‌ساید',
        brand: 'اسنوا',
        model: 'SN8-2026',
        color: 'نقره‌ای تیتانیوم',
        category_id: fridgeCatId
      }
    });
    assert.equal(clerkCreate.status, 403);

    // ADMIN creates product (201)
    const createdFridge = await api('/api/products', {
      method: 'POST',
      token: adminToken,
      body: {
        name: 'یخچال سایدبای‌ساید',
        brand: 'اسنوا',
        model: 'SN8-2026',
        color: 'نقره‌ای تیتانیوم',
        category_id: fridgeCatId,
        specs_json: { capacity: '32 فوت', energy: 'A+' }
      }
    });
    assert.equal(createdFridge.status, 201);
    fridgeId = createdFridge.data.id;

    // Duplicate (brand, model, color) returns 409 Conflict
    const dupProduct = await api('/api/products', {
      method: 'POST',
      token: adminToken,
      body: {
        name: 'یخچال تکراری',
        brand: 'اسنوا',
        model: 'SN8-2026',
        color: 'نقره‌ای تیتانیوم',
        category_id: fridgeCatId
      }
    });
    assert.equal(dupProduct.status, 409);

    // Second product for update & delete tests
    const createdWasher = await api('/api/products', {
      method: 'POST',
      token: adminToken,
      body: {
        name: 'ماشین لباسشویی ۹ کیلویی',
        brand: 'پاکشوما',
        model: 'WT-901',
        color: 'سفید',
        category_id: washerCatId
      }
    });
    assert.equal(createdWasher.status, 201);
    washerId = createdWasher.data.id;

    // CLERK cannot update or delete catalog (403)
    const clerkUpdate = await api(`/api/products/${washerId}`, {
      method: 'PUT',
      token: clerkToken,
      body: {
        name: 'لباسشویی ویرایش',
        brand: 'پاکشوما',
        model: 'WT-901',
        color: 'سفید',
        category_id: washerCatId
      }
    });
    assert.equal(clerkUpdate.status, 403);

    const clerkDelete = await api(`/api/products/${washerId}`, {
      method: 'DELETE',
      token: clerkToken
    });
    assert.equal(clerkDelete.status, 403);

    // ADMIN updates product (200)
    const adminUpdate = await api(`/api/products/${washerId}`, {
      method: 'PUT',
      token: adminToken,
      body: {
        name: 'ماشین لباسشویی ۹ کیلویی اتوماتیک',
        brand: 'پاکشوما',
        model: 'WT-901',
        color: 'سفید',
        category_id: washerCatId
      }
    });
    assert.equal(adminUpdate.status, 200);
    assert.equal(adminUpdate.data.product.name, 'ماشین لباسشویی ۹ کیلویی اتوماتیک');

    // Unused product can be deleted by ADMIN (200), then create a fresh temp one to verify
    const tempProd = await api('/api/products', {
      method: 'POST',
      token: adminToken,
      body: {
        name: 'جاروبرقی آزمایشی',
        brand: 'پارس‌خزر',
        model: 'VC-2000',
        color: 'مشکی مات',
        category_id: fridgeCatId
      }
    });
    assert.equal(tempProd.status, 201);
    const delUnused = await api(`/api/products/${tempProd.data.id}`, {
      method: 'DELETE',
      token: adminToken
    });
    assert.equal(delUnused.status, 200);
  });

  it('TC-06, TC-07, TC-08 & TC-09: Inbound atomic tx with dual unique codes, 409 conflicts, 404 product, and delete protection', async () => {
    // Non-existent product_id -> 404
    const badProdInbound = await api('/api/inbound', {
      method: 'POST',
      token: clerkToken,
      body: {
        waybill_number: 'BAR-404',
        product_id: 99999,
        tracking_code: 'TRK-NONE',
        serial_number: 'SER-NONE'
      }
    });
    assert.equal(badProdInbound.status, 404);

    // CLERK registers item #1 (201)
    const in1 = await api('/api/inbound', {
      method: 'POST',
      token: clerkToken,
      body: {
        waybill_number: 'BAR-1001',
        supplier_name: 'کارخانه اسنوا',
        product_id: fridgeId,
        tracking_code: 'TRK-1001',
        serial_number: 'SER-1001'
      }
    });
    assert.equal(in1.status, 201);
    assert.equal(in1.data.receipt.status, 'IN_STOCK');
    assert.equal(in1.data.receipt.stock_count, 1);

    // Register item #2 for same product (stock -> 2)
    const in2 = await api('/api/inbound', {
      method: 'POST',
      token: adminToken,
      body: {
        waybill_number: 'BAR-1002',
        product_id: fridgeId,
        tracking_code: 'TRK-1002',
        serial_number: 'SER-1002'
      }
    });
    assert.equal(in2.status, 201);
    assert.equal(in2.data.receipt.stock_count, 2);

    // Duplicate tracking_code -> 409 with duplicateField='tracking_code'
    const dupTracking = await api('/api/inbound', {
      method: 'POST',
      token: clerkToken,
      body: {
        waybill_number: 'BAR-1003',
        product_id: fridgeId,
        tracking_code: 'TRK-1001',
        serial_number: 'SER-9999'
      }
    });
    assert.equal(dupTracking.status, 409);
    assert.equal(dupTracking.data.duplicateField, 'tracking_code');

    // Duplicate serial_number -> 409 with duplicateField='serial_number'
    const dupSerial = await api('/api/inbound', {
      method: 'POST',
      token: clerkToken,
      body: {
        waybill_number: 'BAR-1004',
        product_id: fridgeId,
        tracking_code: 'TRK-9999',
        serial_number: 'SER-1002'
      }
    });
    assert.equal(dupSerial.status, 409);
    assert.equal(dupSerial.data.duplicateField, 'serial_number');

    // Verify stock count remained 2 after rejected duplicates (no partial inserts)
    const invBefore = await api(`/api/inventory?search=SN8-2026`, { token: clerkToken });
    assert.equal(invBefore.status, 200);
    assert.equal(invBefore.data.data[0].stock_count, 2);

    // TC-06: Deleting product with physical items/history returns 409 Conflict
    const delInUse = await api(`/api/products/${fridgeId}`, {
      method: 'DELETE',
      token: adminToken
    });
    assert.equal(delInUse.status, 409);
  });

  it('TC-10, TC-11 & TC-12: Outbound dispatch, dual-code mismatch (400), missing (404), and duplicate dispatch (409)', async () => {
    // TC-11: Mismatch between tracking_code (item 1) and serial_number (item 2) -> 400
    const mismatch = await api('/api/outbound', {
      method: 'POST',
      token: clerkToken,
      body: {
        voucher_number: 'HAV-2001',
        tracking_code: 'TRK-1001',
        serial_number: 'SER-1002'
      }
    });
    assert.equal(mismatch.status, 400);

    // Missing code -> 404
    const missing = await api('/api/outbound', {
      method: 'POST',
      token: clerkToken,
      body: {
        voucher_number: 'HAV-2002',
        tracking_code: 'TRK-DOES-NOT-EXIST'
      }
    });
    assert.equal(missing.status, 404);

    // TC-10: Valid outbound with matching dual codes -> 200 OK & stock decrements to 1
    const out1 = await api('/api/outbound', {
      method: 'POST',
      token: clerkToken,
      body: {
        voucher_number: 'HAV-2001',
        recipient_name: 'فروشگاه مرکزی شیراز',
        tracking_code: 'TRK-1001',
        serial_number: 'SER-1001'
      }
    });
    assert.equal(out1.status, 200);
    assert.equal(out1.data.voucher.status, 'DISPATCHED');
    assert.equal(out1.data.voucher.stock_count, 1);

    // TC-12: Re-dispatching already DISPATCHED item -> 409 Conflict
    const outAgain = await api('/api/outbound', {
      method: 'POST',
      token: adminToken,
      body: {
        voucher_number: 'HAV-2003',
        serial_number: 'SER-1001'
      }
    });
    assert.equal(outAgain.status, 409);
  });

  it('TC-13: Live inventory, physical items filter, and paginated transaction logs (US-05)', async () => {
    const inv = await api('/api/inventory?search=SN8-2026&page=1&limit=10', { token: clerkToken });
    assert.equal(inv.status, 200);
    assert.equal(inv.data.data.length, 1);
    assert.equal(inv.data.data[0].stock_count, 1);
    assert.equal(inv.data.pagination.total, 1);

    const inStockItems = await api('/api/inventory/items?status=IN_STOCK', { token: clerkToken });
    assert.equal(inStockItems.status, 200);
    assert.equal(inStockItems.data.data.length, 1);
    assert.equal(inStockItems.data.data[0].tracking_code, 'TRK-1002');

    const dispatchedItems = await api('/api/inventory/items?status=DISPATCHED', { token: clerkToken });
    assert.equal(dispatchedItems.status, 200);
    assert.equal(dispatchedItems.data.data.length, 1);
    assert.equal(dispatchedItems.data.data[0].voucher_number, 'HAV-2001');

    const txAll = await api('/api/transactions?page=1&limit=2', { token: adminToken });
    assert.equal(txAll.status, 200);
    assert.equal(txAll.data.data.length, 2);
    assert.equal(txAll.data.pagination.total, 3);
    assert.equal(txAll.data.pagination.totalPages, 2);

    const txOut = await api('/api/transactions?type=OUTBOUND&search=HAV-2001', { token: adminToken });
    assert.equal(txOut.status, 200);
    assert.equal(txOut.data.data.length, 1);
    assert.equal(txOut.data.data[0].serial_number, 'SER-1001');
  });

  it('Atomic DB transaction rolls back completely on mid-transaction failure', async () => {
    // Force an error mid-transaction and confirm no orphaned waybill/item or stock increment persists
    const beforeWaybills = await db.get('SELECT COUNT(*) AS cnt FROM inbound_waybills');
    const beforeItems = await db.get('SELECT COUNT(*) AS cnt FROM inventory_items');
    const beforeProd = await db.get('SELECT stock_count FROM products WHERE id = ?', [fridgeId]);

    await assert.rejects(() =>
      db.runInTransaction(async () => {
        await db.run(
          'INSERT INTO inbound_waybills (waybill_number, supplier_name) VALUES (?, ?)',
          ['BAR-ROLLBACK', 'تست رول‌بک']
        );
        await db.run('UPDATE products SET stock_count = stock_count + 1 WHERE id = ?', [fridgeId]);
        throw new Error('Simulated mid-transaction disk/constraint failure');
      })
    );

    const afterWaybills = await db.get('SELECT COUNT(*) AS cnt FROM inbound_waybills');
    const afterItems = await db.get('SELECT COUNT(*) AS cnt FROM inventory_items');
    const afterProd = await db.get('SELECT stock_count FROM products WHERE id = ?', [fridgeId]);

    assert.equal(afterWaybills.cnt, beforeWaybills.cnt);
    assert.equal(afterItems.cnt, beforeItems.cnt);
    assert.equal(afterProd.stock_count, beforeProd.stock_count);
  });
});
