const { ValidationError } = require('../errors/AppError');

/**
 * Returns trimmed non-empty string or empty string for missing values.
 * @param {*} val
 * @returns {string}
 */
function cleanString(val) {
  if (typeof val !== 'string') return '';
  return val.trim();
}

/**
 * Parses and validates a positive integer identifier.
 * @param {*} value
 * @param {string} fieldLabel
 * @returns {number}
 */
function requirePositiveInt(value, fieldLabel) {
  const num = Number(value);
  if (!Number.isInteger(num) || num <= 0) {
    throw new ValidationError(`شناسه ${fieldLabel} معتبر نیست.`);
  }
  return num;
}

/**
 * Normalizes page & limit query parameters with safe bounds.
 * @param {*} rawPage
 * @param {*} rawLimit
 * @returns {{ page: number, limit: number, offset: number }}
 */
function parsePagination(rawPage, rawLimit) {
  const parsedPage = Number.parseInt(rawPage, 10);
  const parsedLimit = Number.parseInt(rawLimit, 10);
  const page = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const limit = Number.isFinite(parsedLimit) && parsedLimit > 0 ? Math.min(parsedLimit, 100) : 20;
  return { page, limit, offset: (page - 1) * limit };
}

/**
 * Computes pagination metadata object for list endpoints.
 * @param {number} total
 * @param {number} page
 * @param {number} limit
 */
function buildPaginationMeta(total, page, limit) {
  return {
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit))
  };
}

module.exports = {
  cleanString,
  requirePositiveInt,
  parsePagination,
  buildPaginationMeta
};
