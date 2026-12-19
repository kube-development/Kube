const BaseMiddleware = require('./BaseMiddleware');
const { UnauthorizedError, ForbiddenError } = require('../errors/AppError');

/**
 * Enforces Role-Based Access Control (RBAC) after JWT verification.
 */
class AuthorizeRoleMiddleware extends BaseMiddleware {
  /**
   * @param {string[]} allowedRoles
   */
  constructor(allowedRoles) {
    super();
    this.allowedRoles = allowedRoles;
  }

  async handle(req, res, next) {
    if (!req.user) {
      return next(new UnauthorizedError());
    }

    if (!this.allowedRoles.includes(req.user.role)) {
      return next(new ForbiddenError('عدم دسترسی: این عملیات تنها برای نقش مجاز امکان‌پذیر است.'));
    }

    return super.handle(req, res, next);
  }
}

module.exports = AuthorizeRoleMiddleware;
