const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { ValidationError, UnauthorizedError } = require('../errors/AppError');
const { cleanString } = require('../utils/validators');

/**
 * Business logic for user authentication and JWT issuance.
 */
class AuthService {
  /**
   * @param {import('../repositories/userRepository')} userRepo
   * @param {() => string} getSecret
   * @param {string} [expiresIn='24h']
   */
  constructor(userRepo, getSecret, expiresIn = '24h') {
    this.userRepo = userRepo;
    this.getSecret = getSecret;
    this.expiresIn = expiresIn;
  }

  /**
   * Authenticates credentials and signs a JWT carrying id, username, role, and full_name.
   * @param {{ username?: string, password?: string }} credentials
   */
  async authenticate({ username, password } = {}) {
    const cleanUser = cleanString(username);
    const rawPassword = typeof password === 'string' ? password : '';

    if (!cleanUser || !rawPassword) {
      throw new ValidationError('نام کاربری و رمز عبور الزامی است.');
    }

    const user = await this.userRepo.findByUsername(cleanUser);
    if (!user || user.is_active !== 1 || !bcrypt.compareSync(rawPassword, user.password_hash)) {
      throw new UnauthorizedError('نام کاربری یا رمز عبور اشتباه است.');
    }

    const token = this.signJwt(user);
    return {
      message: 'ورود با موفقیت انجام شد.',
      token,
      user: {
        id: user.id,
        username: user.username,
        full_name: user.full_name,
        role: user.role
      }
    };
  }

  signJwt(user) {
    return jwt.sign(
      {
        id: user.id,
        username: user.username,
        role: user.role,
        full_name: user.full_name
      },
      this.getSecret(),
      { expiresIn: this.expiresIn }
    );
  }

  logout() {
    return { message: 'خروج از سامانه با موفقیت انجام شد.' };
  }
}

module.exports = AuthService;
