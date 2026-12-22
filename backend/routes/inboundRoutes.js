const express = require('express');

/**
 * @param {import('../controllers/inboundController')} inboundController
 * @param {import('express').RequestHandler} authGuard
 */
function createInboundRoutes(inboundController, authGuard) {
  const router = express.Router();

  router.post('/', authGuard, inboundController.register);

  return router;
}

module.exports = createInboundRoutes;
