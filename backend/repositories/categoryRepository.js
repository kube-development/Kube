/**
 * Persistence gateway for the categories table.
 */
class CategoryRepository {
  /**
   * @param {import('../db/database').DatabaseConnection} db
   */
  constructor(db) {
    this.db = db;
  }

  findAll() {
    return this.db.all('SELECT id, title FROM categories ORDER BY id ASC');
  }

  findById(id) {
    return this.db.get('SELECT id, title FROM categories WHERE id = ?', [id]);
  }

  findByTitle(title) {
    return this.db.get('SELECT id, title FROM categories WHERE LOWER(TRIM(title)) = LOWER(TRIM(?))', [title]);
  }

  async create(title) {
    const result = await this.db.run('INSERT INTO categories (title) VALUES (?)', [title]);
    return this.findById(result.lastID);
  }
}

module.exports = CategoryRepository;
