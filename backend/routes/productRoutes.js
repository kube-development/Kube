const express = require('express');

/**
 * @param {import('../controllers/productController')} productController
 * @param {import('express').RequestHandler} authGuard
 * @param {import('express').RequestHandler} adminGuard
 */
function createProductRoutes(productController, authGuard, adminGuard) {
  const router = express.Router();

  router.get('/', authGuard, productController.list);
  router.post('/', adminGuard, productController.create);
  router.put('/:id', adminGuard, productController.update);
  router.delete('/:id', adminGuard, productController.remove);

  return router;
}

module.exports = createProductRoutes;
