const { AppError } = require('../errors/AppError');

/**
 * Centralized Express error-handling middleware translating AppError instances
 * and malformed JSON payloads into consistent Persian JSON responses.
 */
function errorHandler(err, _req, res, _next) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      error: err.message,
      code: err.code,
      ...err.extraData
    });
  }

  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      error: 'ساختار JSON درخواست نامعتبر است.',
      code: 'INVALID_JSON'
    });
  }

  console.error('[Unhandled Server Error]', err);
  return res.status(500).json({
    error: 'خطای داخلی سرور رخ داد.',
    code: 'INTERNAL_SERVER_ERROR'
  });
}

module.exports = errorHandler;
