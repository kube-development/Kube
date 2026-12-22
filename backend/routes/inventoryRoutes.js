const express = require('express');

/**
 * @param {import('../controllers/inventoryController')} inventoryController
 * @param {import('express').RequestHandler} authGuard
 */
function createInventoryRoutes(inventoryController, authGuard) {
  const router = express.Router();

  router.get('/inventory', authGuard, inventoryController.summary);
  router.get('/inventory/items', authGuard, inventoryController.items);
  router.get('/transactions', authGuard, inventoryController.transactions);

  return router;
}

module.exports = createInventoryRoutes;
