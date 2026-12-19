/**
 * Abstract base handler implementing the Chain of Responsibility (IMiddleware)
 * pattern for Express request pre-processing (Authentication + RBAC Authorization).
 */
class BaseMiddleware {
  constructor() {
    this.nextHandler = null;
  }

  /**
   * Links the next middleware handler in the chain.
   * @param {BaseMiddleware} handler
   * @returns {BaseMiddleware}
   */
  setNext(handler) {
    this.nextHandler = handler;
    return handler;
  }

  /**
   * Delegates execution to the next linked handler, or hands off to Express router.
   * @param {import('express').Request} req
   * @param {import('express').Response} res
   * @param {import('express').NextFunction} next
   */
  async handle(req, res, next) {
    if (this.nextHandler) {
      return this.nextHandler.handle(req, res, next);
    }
    return next();
  }

  /**
   * Adapts the handler chain into a standard Express middleware function.
   * @returns {import('express').RequestHandler}
   */
  asExpressMiddleware() {
    return (req, res, next) => {
      Promise.resolve(this.handle(req, res, next)).catch(next);
    };
  }
}

module.exports = BaseMiddleware;
