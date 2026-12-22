const express = require('express');

/**
 * @param {import('../controllers/outboundController')} outboundController
 * @param {import('express').RequestHandler} authGuard
 */
function createOutboundRoutes(outboundController, authGuard) {
  const router = express.Router();

  router.post('/', authGuard, outboundController.register);

  return router;
}

module.exports = createOutboundRoutes;
