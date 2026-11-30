const express = require('express');
const db = require('../db/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// همه مسیرهای کالا نیاز به لاگین دارند
router.use(authenticateToken);

// دریافت لیست تمام کالاها (GET /api/products)
router.get('/', (req, res) => {
  db.all('SELECT * FROM products ORDER BY id DESC', [], (err, rows) => {
    if (err) return res.status(500).json({ error: 'خطا در دریافت لیست کالاها.' });
    res.json(rows);
  });
});

// افزودن کالای جدید (POST /api/products)
router.post('/', (req, res) => {
  const { name, brand, model, category } = req.body;
  if (!name || !brand || !model || !category) {
    return res.status(400).json({ error: 'لطفاً نام، برند، مدل و دسته‌بندی کالا را کامل وارد کنید.' });
  }

  const sql = 'INSERT INTO products (name, brand, model, category) VALUES (?, ?, ?, ?)';
  db.run(sql, [name, brand, model, category], function (err) {
    if (err) return res.status(500).json({ error: 'خطا در ثبت کالا.' });
    res.status(201).json({
      id: this.lastID,
      name,
      brand,
      model,
      category,
      message: 'کالا با موفقیت ثبت شد.'
    });
  });
});

// ویرایش کالا (PUT /api/products/:id)
router.put('/:id', (req, res) => {
  const { name, brand, model, category } = req.body;
  const { id } = req.params;

  if (!name || !brand || !model || !category) {
    return res.status(400).json({ error: 'تمام فیلدها برای ویرایش الزامی هستند.' });
  }

  const sql = 'UPDATE products SET name = ?, brand = ?, model = ?, category = ? WHERE id = ?';
  db.run(sql, [name, brand, model, category, id], function (err) {
    if (err) return res.status(500).json({ error: 'خطا در ویرایش کالا.' });
    if (this.changes === 0) return res.status(404).json({ error: 'کالا پیدا نشد.' });
    res.json({ message: 'اطلاعات کالا با موفقیت به‌روزرسانی شد.' });
  });
});

// حذف کالا (DELETE /api/products/:id)
router.delete('/:id', (req, res) => {
  const { id } = req.params;
  db.run('DELETE FROM products WHERE id = ?', [id], function (err) {
    if (err) return res.status(500).json({ error: 'خطا در حذف کالا (ممکن است برای این کالا تراکنش ثبت شده باشد).' });
    if (this.changes === 0) return res.status(404).json({ error: 'کالا پیدا نشد.' });
    res.json({ message: 'کالا با موفقیت حذف شد.' });
  });
});

module.exports = router;