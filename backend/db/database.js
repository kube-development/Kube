const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcryptjs');

const DEFAULT_CATEGORIES = [
  'یخچال و فریزر',
  'ماشین لباسشویی',
  'اجاق گاز',
  'جاروبرقی',
  'تلویزیون',
  'کولر گازی',
  'سایر لوازم خانگی'
];

/**
 * Resolves the configured SQLite database path (supports ':memory:' for unit/integration tests).
 * @param {string} [customPath]
 * @returns {string}
 */
function resolveDbPath(customPath) {
  const raw = customPath || process.env.DB_PATH || './db/kube.db';
  if (raw === ':memory:') return ':memory:';
  return path.isAbsolute(raw) ? raw : path.resolve(__dirname, '..', raw);
}

/**
 * Creates a Promise-wrapped SQLite database handle configured with WAL mode,
 * foreign-key enforcement, and atomic transaction support.
 */
class DatabaseConnection {
  /**
   * @param {string} [customPath]
   */
  constructor(customPath) {
    this.dbPath = resolveDbPath(customPath);
    this.db = null;
    this.txQueue = Promise.resolve();
  }

  /**
   * Opens the SQLite connection, creates tables/indexes, and seeds default records.
   * @returns {Promise<DatabaseConnection>}
   */
  async init() {
    if (this.db) return this;

    await new Promise((resolve, reject) => {
      this.db = new sqlite3.Database(this.dbPath, (err) => {
        if (err) return reject(err);
        resolve();
      });
    });

    await this.run('PRAGMA foreign_keys = ON');
    if (this.dbPath !== ':memory:') {
      await this.run('PRAGMA journal_mode = WAL');
    }
    await this.run('PRAGMA busy_timeout = 5000');

    await this._createSchema();
    await this._seedDefaults();
    return this;
  }

  /**
   * Executes a write statement (INSERT/UPDATE/DELETE/DDL).
   * @param {string} sql
   * @param {Array} [params=[]]
   * @returns {Promise<{ lastID: number, changes: number }>}
   */
  run(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.db.run(sql, params, function onRun(err) {
        if (err) return reject(err);
        resolve({ lastID: this.lastID, changes: this.changes });
      });
    });
  }

  /**
   * Fetches a single row.
   * @param {string} sql
   * @param {Array} [params=[]]
   * @returns {Promise<object|undefined>}
   */
  get(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.db.get(sql, params, (err, row) => {
        if (err) return reject(err);
        resolve(row);
      });
    });
  }

  /**
   * Fetches all matching rows.
   * @param {string} sql
   * @param {Array} [params=[]]
   * @returns {Promise<object[]>}
   */
  all(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.db.all(sql, params, (err, rows) => {
        if (err) return reject(err);
        resolve(rows);
      });
    });
  }

  /**
   * Runs an async callback inside a serialized atomic SQLite transaction.
   * Serializing transactions via txQueue prevents overlapping BEGIN statements
   * on the shared sqlite3 connection.
   * @template T
   * @param {() => Promise<T>} fn
   * @returns {Promise<T>}
   */
  runInTransaction(fn) {
    const task = this.txQueue.then(async () => {
      await this.run('BEGIN IMMEDIATE TRANSACTION');
      try {
        const result = await fn();
        await this.run('COMMIT');
        return result;
      } catch (err) {
        try {
          await this.run('ROLLBACK');
        } catch (_rollbackErr) {
          // Ignore rollback error if transaction was already aborted by SQLite
        }
        throw err;
      }
    });

    // Keep queue alive even if one transaction fails
    this.txQueue = task.catch(() => {});
    return task;
  }

  /**
   * Closes the underlying SQLite connection.
   * @returns {Promise<void>}
   */
  close() {
    if (!this.db) return Promise.resolve();
    const handle = this.db;
    this.db = null;
    return new Promise((resolve, reject) => {
      handle.close((err) => {
        if (err) return reject(err);
        resolve();
      });
    });
  }

  async _createSchema() {
    await this.run(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        full_name TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'CLERK' CHECK(role IN ('ADMIN', 'CLERK')),
        is_active INTEGER NOT NULL DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await this.run(`
      CREATE TABLE IF NOT EXISTS categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT UNIQUE NOT NULL
      )
    `);

    await this.run(`
      CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        category_id INTEGER NOT NULL,
        name TEXT NOT NULL,
        brand TEXT NOT NULL,
        model TEXT NOT NULL,
        color TEXT NOT NULL,
        specs_json TEXT NOT NULL DEFAULT '{}',
        stock_count INTEGER NOT NULL DEFAULT 0 CHECK(stock_count >= 0),
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (category_id) REFERENCES categories(id),
        UNIQUE (brand, model, color)
      )
    `);

    await this.run(`
      CREATE TABLE IF NOT EXISTS inbound_waybills (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        waybill_number TEXT NOT NULL,
        supplier_name TEXT NOT NULL DEFAULT '',
        received_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await this.run(`
      CREATE TABLE IF NOT EXISTS outbound_vouchers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        voucher_number TEXT NOT NULL,
        recipient_name TEXT NOT NULL DEFAULT '',
        dispatched_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await this.run(`
      CREATE TABLE IF NOT EXISTS inventory_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        product_id INTEGER NOT NULL,
        waybill_id INTEGER NOT NULL,
        voucher_id INTEGER NULL,
        tracking_code TEXT UNIQUE NOT NULL,
        serial_number TEXT UNIQUE NOT NULL,
        status TEXT NOT NULL DEFAULT 'IN_STOCK' CHECK(status IN ('IN_STOCK', 'DISPATCHED')),
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (product_id) REFERENCES products(id),
        FOREIGN KEY (waybill_id) REFERENCES inbound_waybills(id),
        FOREIGN KEY (voucher_id) REFERENCES outbound_vouchers(id)
      )
    `);

    await this.run(`
      CREATE TABLE IF NOT EXISTS transactions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        type TEXT NOT NULL CHECK(type IN ('INBOUND', 'OUTBOUND')),
        item_id INTEGER NOT NULL,
        product_id INTEGER NOT NULL,
        user_id INTEGER NOT NULL,
        document_ref TEXT NOT NULL,
        tracking_code TEXT NOT NULL,
        serial_number TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (item_id) REFERENCES inventory_items(id),
        FOREIGN KEY (product_id) REFERENCES products(id),
        FOREIGN KEY (user_id) REFERENCES users(id)
      )
    `);

    await this.run('CREATE INDEX IF NOT EXISTS idx_items_product_status ON inventory_items(product_id, status)');
    await this.run('CREATE INDEX IF NOT EXISTS idx_transactions_created_at ON transactions(created_at DESC, id DESC)');
  }

  async _seedDefaults() {
    for (const title of DEFAULT_CATEGORIES) {
      await this.run('INSERT OR IGNORE INTO categories (title) VALUES (?)', [title]);
    }

    const existingAdmin = await this.get('SELECT id FROM users WHERE username = ?', ['admin']);
    if (!existingAdmin) {
      const adminHash = bcrypt.hashSync(process.env.SEED_ADMIN_PASSWORD || 'admin123', 10);
      await this.run(
        'INSERT INTO users (username, password_hash, full_name, role, is_active) VALUES (?, ?, ?, ?, 1)',
        ['admin', adminHash, 'علی ارشدی', 'ADMIN']
      );
    }

    const existingClerk = await this.get('SELECT id FROM users WHERE username = ?', ['clerk']);
    if (!existingClerk) {
      const clerkHash = bcrypt.hashSync(process.env.SEED_CLERK_PASSWORD || 'clerk123', 10);
      await this.run(
        'INSERT INTO users (username, password_hash, full_name, role, is_active) VALUES (?, ?, ?, ?, 1)',
        ['clerk', clerkHash, 'انباردار شیفت', 'CLERK']
      );
    }
  }
}

module.exports = { DatabaseConnection, resolveDbPath, DEFAULT_CATEGORIES };
