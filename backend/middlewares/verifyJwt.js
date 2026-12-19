const jwt = require('jsonwebtoken');
const BaseMiddleware = require('./BaseMiddleware');
const { UnauthorizedError } = require('../errors/AppError');

/**
 * Verifies the Bearer JWT token and attaches the decoded user payload to req.user.
 */
class VerifyJwtMiddleware extends BaseMiddleware {
  /**
   * @param {() => string} getSecret
   */
  constructor(getSecret) {
    super();
    this.getSecret = getSecret;
  }

  async handle(req, res, next) {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.startsWith('Bearer ')
      ? authHeader.slice(7).trim()
      : null;

    if (!token) {
      return next(new UnauthorizedError('دسترسی غیرمجاز: لطفاً ابتدا وارد سامانه شوید.'));
    }

    try {
      const secret = this.getSecret();
      const decoded = jwt.verify(token, secret);
      req.user = decoded;
      return super.handle(req, res, next);
    } catch (_err) {
      return next(new UnauthorizedError('توکن احراز هویت نامعتبر یا منقضی شده است.'));
    }
  }
}

module.exports = VerifyJwtMiddleware;
