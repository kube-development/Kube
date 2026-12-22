require('dotenv').config();

const { DatabaseConnection } = require('./db/database');
const { createApp } = require('./app');

async function startServer() {
  if (!process.env.JWT_SECRET) {
    console.error('خطای پیکربندی: متغیر محیطی JWT_SECRET در فایل .env تنظیم نشده است.');
    process.exit(1);
  }

  const PORT = Number(process.env.PORT) || 5000;
  const HOST = process.env.HOST || '0.0.0.0';

  const db = new DatabaseConnection();
  await db.init();
  console.log(`اتصال به دیتابیس SQLite برقرار شد: ${db.dbPath}`);

  const app = createApp({ db });
  const server = app.listen(PORT, HOST, () => {
    console.log(`سرور کیوب روی آدرس http://localhost:${PORT} در حال اجراست.`);
  });

  const shutdown = async () => {
    server.close(async () => {
      await db.close();
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

startServer().catch((err) => {
  console.error('خطا در راه‌اندازی سرور کیوب:', err);
  process.exit(1);
});
