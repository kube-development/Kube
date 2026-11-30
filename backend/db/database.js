const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcryptjs');

const dbPath = path.join(__dirname, 'kube.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('خطا در اتصال به دیتابیس:', err.message);
  } else {
    console.log('اتصال به دیتابیس SQLite (kube.db) برقرار شد.');
  }
});

db.serialize(() => {
  // فعال‌سازی کلیدهای خارجی
  db.run('PRAGMA foreign_keys = ON');

  // ۱. جدول کاربران (مدیر و اپراتور/منشی)
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      full_name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'operator',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // ۲. جدول کالاهای پایه (کاتالوگ لوازم خانگی)
  db.run(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      brand TEXT NOT NULL,
      model TEXT NOT NULL,
      category TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // ۳. جدول اقلام انبار با کد رهگیری منحصربه‌فرد
  db.run(`
    CREATE TABLE IF NOT EXISTS items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL,
      tracking_code TEXT UNIQUE NOT NULL,
      status TEXT NOT NULL DEFAULT 'in_stock', -- in_stock | exited
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (product_id) REFERENCES products(id)
    )
  `);

  // ۴. جدول تراکنش‌ها (لاگ بارنامه ورود و حواله خروج با تاریخ و ساعت دقیق)
  db.run(`
    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL, -- in | out
      document_number TEXT NOT NULL,
      tracking_code TEXT NOT NULL,
      product_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (product_id) REFERENCES products(id),
      FOREIGN KEY (user_id) REFERENCES users(id)
    )
  `);

  // ساخت اکانت مدیر پیش‌فرض در صورت نبودن
  db.get('SELECT id FROM users WHERE username = ?', ['admin'], (err, row) => {
    if (!err && !row) {
      const hash = bcrypt.hashSync('admin123', 10);
      db.run(
        'INSERT INTO users (username, password_hash, full_name, role) VALUES (?, ?, ?, ?)',
        ['admin', hash, 'علی ارشدی', 'admin'],
        () => console.log('اکانت مدیر پیش‌فرض ساخته شد -> username: admin | pass: admin123')
      );
    }
  });
});

module.exports = db;