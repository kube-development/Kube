/**
 * Persistence gateway for the users table.
 */
class UserRepository {
  /**
   * @param {import('../db/database').DatabaseConnection} db
   */
  constructor(db) {
    this.db = db;
  }

  /**
   * @param {string} username
   * @returns {Promise<object|undefined>}
   */
  findByUsername(username) {
    return this.db.get('SELECT * FROM users WHERE username = ?', [username]);
  }

  /**
   * @param {number} id
   * @returns {Promise<object|undefined>}
   */
  findById(id) {
    return this.db.get(
      'SELECT id, username, full_name, role, is_active, created_at FROM users WHERE id = ?',
      [id]
    );
  }
}

module.exports = UserRepository;
