const { ItemStatus, TransactionType } = require('../constants/enums');
const { ConflictError } = require('../errors/AppError');

/**
 * Persistence gateway for inventory_items, waybills, vouchers, and transactions,
 * including atomic transaction helpers for inbound and outbound workflows.
 */
class InventoryRepository {
  /**
   * @param {import('../db/database').DatabaseConnection} db
   */
  constructor(db) {
    this.db = db;
  }

  findItemsByCodes(trackingCode, serialNumber) {
    return this.db.all(
      'SELECT * FROM inventory_items WHERE tracking_code = ? OR serial_number = ?',
      [trackingCode, serialNumber]
    );
  }

  findByTrackingCode(trackingCode) {
    return this.db.get('SELECT * FROM inventory_items WHERE tracking_code = ?', [trackingCode]);
  }

  findBySerialNumber(serialNumber) {
    return this.db.get('SELECT * FROM inventory_items WHERE serial_number = ?', [serialNumber]);
  }

  /**
   * Atomically creates waybill, physical inventory item, stock increment, and INBOUND log.
   */
  insertAtomicInbound({ waybill_number, supplier_name, product_id, user_id, tracking_code, serial_number }) {
    return this.db.runInTransaction(async () => {
      const waybillRes = await this.db.run(
        'INSERT INTO inbound_waybills (waybill_number, supplier_name) VALUES (?, ?)',
        [waybill_number, supplier_name]
      );

      const itemRes = await this.db.run(
        `INSERT INTO inventory_items (product_id, waybill_id, tracking_code, serial_number, status)
         VALUES (?, ?, ?, ?, ?)`,
        [product_id, waybillRes.lastID, tracking_code, serial_number, ItemStatus.IN_STOCK]
      );

      await this.db.run(
        'UPDATE products SET stock_count = stock_count + 1 WHERE id = ?',
        [product_id]
      );

      const txRes = await this.db.run(
        `INSERT INTO transactions
         (type, item_id, product_id, user_id, document_ref, tracking_code, serial_number)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          TransactionType.INBOUND,
          itemRes.lastID,
          product_id,
          user_id,
          waybill_number,
          tracking_code,
          serial_number
        ]
      );

      const product = await this.db.get('SELECT stock_count FROM products WHERE id = ?', [product_id]);

      return {
        transaction_id: txRes.lastID,
        waybill_id: waybillRes.lastID,
        waybill_number,
        item_id: itemRes.lastID,
        product_id,
        tracking_code,
        serial_number,
        status: ItemStatus.IN_STOCK,
        stock_count: product.stock_count
      };
    });
  }

  /**
   * Atomically creates outbound voucher, marks item DISPATCHED, decrements stock safely, and records OUTBOUND log.
   */
  markDispatchedAtomic({ voucher_number, recipient_name, item, user_id }) {
    return this.db.runInTransaction(async () => {
      const voucherRes = await this.db.run(
        'INSERT INTO outbound_vouchers (voucher_number, recipient_name) VALUES (?, ?)',
        [voucher_number, recipient_name]
      );

      const itemUpdate = await this.db.run(
        `UPDATE inventory_items
         SET status = ?, voucher_id = ?
         WHERE id = ? AND status = ?`,
        [ItemStatus.DISPATCHED, voucherRes.lastID, item.id, ItemStatus.IN_STOCK]
      );

      if (itemUpdate.changes === 0) {
        throw new ConflictError('این قلم کالا قبلاً از انبار خارج شده است.');
      }

      const prodUpdate = await this.db.run(
        'UPDATE products SET stock_count = stock_count - 1 WHERE id = ? AND stock_count > 0',
        [item.product_id]
      );

      if (prodUpdate.changes === 0) {
        throw new ConflictError('موجودی کالا برای خروج کافی نیست.');
      }

      const txRes = await this.db.run(
        `INSERT INTO transactions
         (type, item_id, product_id, user_id, document_ref, tracking_code, serial_number)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          TransactionType.OUTBOUND,
          item.id,
          item.product_id,
          user_id,
          voucher_number,
          item.tracking_code,
          item.serial_number
        ]
      );

      const product = await this.db.get('SELECT stock_count FROM products WHERE id = ?', [item.product_id]);

      return {
        transaction_id: txRes.lastID,
        voucher_id: voucherRes.lastID,
        voucher_number,
        item_id: item.id,
        product_id: item.product_id,
        tracking_code: item.tracking_code,
        serial_number: item.serial_number,
        status: ItemStatus.DISPATCHED,
        stock_count: product.stock_count
      };
    });
  }

  async findInventorySummary({ search, categoryId, limit, offset }) {
    const conditions = [];
    const params = [];

    if (categoryId) {
      conditions.push('p.category_id = ?');
      params.push(Number(categoryId));
    }

    if (search) {
      conditions.push(`(
        p.name LIKE ? OR p.brand LIKE ? OR p.model LIKE ? OR p.color LIKE ? OR c.title LIKE ?
        OR EXISTS (
          SELECT 1 FROM inventory_items ii
          WHERE ii.product_id = p.id
            AND (ii.tracking_code LIKE ? OR ii.serial_number LIKE ?)
        )
      )`);
      const like = `%${search}%`;
      params.push(like, like, like, like, like, like, like);
    }

    const whereClause = conditions.length > 0 ? 'WHERE ' + conditions.join(' AND ') : '';

    const countRow = await this.db.get(
      `SELECT COUNT(*) AS total
       FROM products p
       JOIN categories c ON p.category_id = c.id
       ${whereClause}`,
      params
    );

    const rows = await this.db.all(
      `SELECT
        p.id, p.category_id, c.title AS category_title,
        p.name, p.brand, p.model, p.color, p.specs_json,
        COUNT(CASE WHEN i.status = ? THEN 1 END) AS stock_count
       FROM products p
       JOIN categories c ON p.category_id = c.id
       LEFT JOIN inventory_items i ON p.id = i.product_id
       ${whereClause}
       GROUP BY p.id
       ORDER BY p.id DESC
       LIMIT ? OFFSET ?`,
      [ItemStatus.IN_STOCK, ...params, limit, offset]
    );

    return { rows, total: countRow ? countRow.total : 0 };
  }

  async findPhysicalItems({ search, status, productId, limit, offset }) {
    const conditions = [];
    const params = [];

    if (status) {
      conditions.push('i.status = ?');
      params.push(status);
    }

    if (productId) {
      conditions.push('i.product_id = ?');
      params.push(Number(productId));
    }

    if (search) {
      conditions.push(`(
        i.tracking_code LIKE ? OR i.serial_number LIKE ?
        OR p.name LIKE ? OR p.brand LIKE ? OR p.model LIKE ? OR p.color LIKE ?
        OR w.waybill_number LIKE ? OR COALESCE(v.voucher_number, '') LIKE ?
      )`);
      const like = `%${search}%`;
      params.push(like, like, like, like, like, like, like, like);
    }

    const whereClause = conditions.length > 0 ? 'WHERE ' + conditions.join(' AND ') : '';

    const baseJoin = `
      FROM inventory_items i
      JOIN products p ON i.product_id = p.id
      JOIN categories c ON p.category_id = c.id
      JOIN inbound_waybills w ON i.waybill_id = w.id
      LEFT JOIN outbound_vouchers v ON i.voucher_id = v.id
    `;

    const countRow = await this.db.get(
      `SELECT COUNT(*) AS total ${baseJoin} ${whereClause}`,
      params
    );

    const rows = await this.db.all(
      `SELECT
        i.id, i.product_id, i.tracking_code, i.serial_number, i.status, i.created_at,
        p.name AS product_name, p.brand, p.model, p.color, c.title AS category_title,
        w.waybill_number, w.received_at,
        v.voucher_number, v.dispatched_at
       ${baseJoin}
       ${whereClause}
       ORDER BY i.id DESC
       LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    return { rows, total: countRow ? countRow.total : 0 };
  }

  async findTransactionLogs({ search, type, limit, offset }) {
    const conditions = [];
    const params = [];

    if (type) {
      conditions.push('t.type = ?');
      params.push(type);
    }

    if (search) {
      conditions.push(`(
        t.tracking_code LIKE ? OR t.serial_number LIKE ? OR t.document_ref LIKE ?
        OR p.name LIKE ? OR p.brand LIKE ? OR p.model LIKE ? OR p.color LIKE ?
      )`);
      const like = `%${search}%`;
      params.push(like, like, like, like, like, like, like);
    }

    const whereClause = conditions.length > 0 ? 'WHERE ' + conditions.join(' AND ') : '';

    const baseJoin = `
      FROM transactions t
      JOIN products p ON t.product_id = p.id
      JOIN users u ON t.user_id = u.id
    `;

    const countRow = await this.db.get(
      `SELECT COUNT(*) AS total ${baseJoin} ${whereClause}`,
      params
    );

    const rows = await this.db.all(
      `SELECT
        t.id, t.type, t.document_ref, t.tracking_code, t.serial_number, t.created_at,
        t.item_id, t.product_id,
        p.name AS product_name, p.brand, p.model, p.color,
        u.id AS user_id, u.full_name AS user_name, u.role AS user_role
       ${baseJoin}
       ${whereClause}
       ORDER BY t.created_at DESC, t.id DESC
       LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    return { rows, total: countRow ? countRow.total : 0 };
  }
}

module.exports = InventoryRepository;
