const express = require('express');
const db = require('../db/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

router.use(authenticateToken);

// ۱. ثبت بارنامه / ورود کالا (US-03)
router.post('/in', (req, res) => {
  const { document_number, product_id, tracking_code } = req.body;
  const user_id = req.user.id;

  if (!document_number || !product_id || !tracking_code) {
    return res.status(400).json({ error: 'شماره بارنامه، شناسه کالا و کد رهگیری الزامی هستند.' });
  }

  db.get(`SELECT * FROM items WHERE tracking_code = ?`, [tracking_code], (err, existingItem) => {
    if (err) return res.status(500).json({ error: 'خطای سرور در بررسی کد رهگیری.' });
    if (existingItem) {
      return res.status(400).json({ error: 'این کد رهگیری قبلاً در سیستم ثبت شده است.' });
    }

    db.run(
      `INSERT INTO items (product_id, tracking_code, status) VALUES (?, ?, ?)`,
      [product_id, tracking_code, 'in_stock'],
      function (err) {
        if (err) return res.status(500).json({ error: 'خطا در ثبت کالا.' });

        db.run(
          `INSERT INTO transactions (type, document_number, tracking_code, product_id, user_id) VALUES (?, ?, ?, ?, ?)`,
          ['in', document_number, tracking_code, product_id, user_id],
          function (err) {
            if (err) return res.status(500).json({ error: 'خطا در ثبت لاگ ورود.' });

            res.status(201).json({
              message: 'ورود کالا با موفقیت ثبت شد.',
              transaction_id: this.lastID,
              tracking_code
            });
          }
        );
      }
    );
  });
});

// ۲. ثبت حواله / خروج کالا (US-04)
router.post('/out', (req, res) => {
  const { document_number, tracking_code } = req.body;
  const user_id = req.user.id;

  if (!document_number || !tracking_code) {
    return res.status(400).json({ error: 'شماره حواله و کد رهگیری الزامی هستند.' });
  }

  db.get(`SELECT * FROM items WHERE tracking_code = ?`, [tracking_code], (err, item) => {
    if (err) return res.status(500).json({ error: 'خطای سرور در بررسی موجودی.' });
    if (!item || item.status !== 'in_stock') {
      return res.status(404).json({ error: 'کالا با این کد رهگیری در انبار موجود نیست.' });
    }

    db.run(
      `UPDATE items SET status = ? WHERE id = ?`,
      ['exited', item.id],
      function (err) {
        if (err) return res.status(500).json({ error: 'خطا در به‌روزرسانی وضعیت کالا.' });

        db.run(
          `INSERT INTO transactions (type, document_number, tracking_code, product_id, user_id) VALUES (?, ?, ?, ?, ?)`,
          ['out', document_number, tracking_code, item.product_id, user_id],
          function (err) {
            if (err) return res.status(500).json({ error: 'خطا در ثبت لاگ خروج.' });

            res.json({
              message: 'خروج کالا با موفقیت ثبت شد.',
              transaction_id: this.lastID,
              tracking_code
            });
          }
        );
      }
    );
  });
});

// ۳. موجودی لحظه‌ای و جستجو (US-05)
router.get('/inventory', (req, res) => {
  const { search } = req.query;
  let sql = `
    SELECT 
      p.id, p.name, p.brand, p.model, p.category,
      COUNT(CASE WHEN i.status = 'in_stock' THEN 1 END) AS stock_count
    FROM products p
    LEFT JOIN items i ON p.id = i.product_id
  `;
  const params = [];

  if (search) {
    sql += ` WHERE p.name LIKE ? OR p.brand LIKE ? OR p.model LIKE ? OR p.category LIKE ?`;
    const like = `%${search}%`;
    params.push(like, like, like, like);
  }

  sql += ` GROUP BY p.id ORDER BY p.id DESC`;

  db.all(sql, params, (err, rows) => {
    if (err) return res.status(500).json({ error: 'خطا در دریافت موجودی انبار.' });
    res.json(rows);
  });
});

// ۴. تاریخچه (لاگ) ورود و خروج و جستجو (US-05)
router.get('/', (req, res) => {
  const { search } = req.query;
  let sql = `
    SELECT 
      t.id, t.type, t.document_number, t.tracking_code, t.timestamp,
      p.name AS product_name, p.brand, p.model,
      u.full_name AS user_name
    FROM transactions t
    JOIN products p ON t.product_id = p.id
    JOIN users u ON t.user_id = u.id
  `;
  const params = [];

  if (search) {
    sql += ` WHERE t.tracking_code LIKE ? OR t.document_number LIKE ? OR p.name LIKE ?`;