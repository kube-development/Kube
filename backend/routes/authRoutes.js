const express = require('express');

/**
 * @param {import('../controllers/authController')} authController
 * @param {import('express').RequestHandler} authGuard
 */
function createAuthRoutes(authController, authGuard) {
  const router = express.Router();

  router.post('/login', authController.login);
  router.post('/logout', authGuard, authController.logout);

  return router;
}

module.exports = createAuthRoutes;
