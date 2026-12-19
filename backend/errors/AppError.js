/**
 * Base domain/application error mapped cleanly to HTTP responses by errorHandler.
 */
class AppError extends Error {
  /**
   * @param {number} statusCode
   * @param {string} message
   * @param {string} [code='APP_ERROR']
   * @param {object} [extraData={}]
   */
  constructor(statusCode, message, code = 'APP_ERROR', extraData = {}) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.code = code;
    this.extraData = extraData;
  }
}

class ValidationError extends AppError {
  constructor(message, extraData = {}) {
    super(400, message, 'VALIDATION_ERROR', extraData);
  }
}

class UnauthorizedError extends AppError {
  constructor(message = 'دسترسی غیرمجاز: لطفاً ابتدا وارد سامانه شوید.') {
    super(401, message, 'UNAUTHORIZED');
  }
}

class ForbiddenError extends AppError {
  constructor(message = 'عدم دسترسی: شما مجوز انجام این عملیات را ندارید.') {
    super(403, message, 'FORBIDDEN');
  }
}

class NotFoundError extends AppError {
  constructor(message = 'مورد درخواستی یافت نشد.') {
    super(404, message, 'NOT_FOUND');
  }
}

class ConflictError extends AppError {
  constructor(message, extraData = {}) {
    super(409, message, 'CONFLICT', extraData);
  }
}

module.exports = {
  AppError,
  ValidationError,
  UnauthorizedError,
  ForbiddenError,
  NotFoundError,
  ConflictError
};
