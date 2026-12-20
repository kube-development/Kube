/**
 * Persistence gateway for appliance catalog products.
 */
class ProductRepository {
  /**
   * @param {import('../db/database').DatabaseConnection} db
   */
  constructor(db) {
    this.db = db;
  }

  findAll({ search, categoryId } = {}) {
    let sql = `
      SELECT
        p.id, p.category_id, c.title AS category_title,
        p.name, p.brand, p.model, p.color, p.specs_json,
        p.stock_count, p.created_at
      FROM products p
      JOIN categories c ON p.category_id = c.id
    `;
    const conditions = [];
    const params = [];

    if (categoryId) {
      conditions.push('p.category_id = ?');
      params.push(Number(categoryId));
    }

    if (search) {
      conditions.push('(p.name LIKE ? OR p.brand LIKE ? OR p.model LIKE ? OR p.color LIKE ? OR c.title LIKE ?)');
      const like = `%${search}%`;
      params.push(like, like, like, like, like);
    }

    if (conditions.length > 0) {
      sql += ' WHERE ' + conditions.join(' AND ');
    }

    sql += ' ORDER BY p.id DESC';
    return this.db.all(sql, params);
  }

  findById(id) {
    return this.db.get(
      `SELECT
        p.id, p.category_id, c.title AS category_title,
        p.name, p.brand, p.model, p.color, p.specs_json,
        p.stock_count, p.created_at
       FROM products p
       JOIN categories c ON p.category_id = c.id
       WHERE p.id = ?`,
      [id]
    );
  }

  async existsByBrandModelColor(brand, model, color, excludeId = null) {
    let sql = `
      SELECT id FROM products
      WHERE LOWER(TRIM(brand)) = LOWER(TRIM(?))
        AND LOWER(TRIM(model)) = LOWER(TRIM(?))
        AND LOWER(TRIM(color)) = LOWER(TRIM(?))
    `;
    const params = [brand, model, color];
    if (excludeId !== null) {
      sql += ' AND id != ?';
      params.push(excludeId);
    }
    const row = await this.db.get(sql, params);
    return Boolean(row);
  }

  async create({ category_id, name, brand, model, color, specs_json }) {
    const res = await this.db.run(
      `INSERT INTO products (category_id, name, brand, model, color, specs_json)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [category_id, name, brand, model, color, specs_json]
    );
    return this.findById(res.lastID);
  }

  async update(id, { category_id, name, brand, model, color, specs_json }) {
    await this.db.run(
      `UPDATE products
       SET category_id = ?, name = ?, brand = ?, model = ?, color = ?, specs_json = ?
       WHERE id = ?`,
      [category_id, name, brand, model, color, specs_json, id]
    );
    return this.findById(id);
  }

  async hasHistoryOrItems(id) {
    const item = await this.db.get('SELECT id FROM inventory_items WHERE product_id = ? LIMIT 1', [id]);
    if (item) return true;
    const tx = await this.db.get('SELECT id FROM transactions WHERE product_id = ? LIMIT 1', [id]);
    return Boolean(tx);
  }

  remove(id) {
    return this.db.run('DELETE FROM products WHERE id = ?', [id]);
  }
}

module.exports = ProductRepository;
