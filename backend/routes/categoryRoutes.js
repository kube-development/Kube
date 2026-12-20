const express = require('express');

/**
 * @param {import('../controllers/categoryController')} categoryController
 * @param {import('express').RequestHandler} authGuard
 * @param {import('express').RequestHandler} adminGuard
 */
function createCategoryRoutes(categoryController, authGuard, adminGuard) {
  const router = express.Router();

  router.get('/', authGuard, categoryController.list);
  router.post('/', adminGuard, categoryController.create);

  return router;
}

module.exports = createCategoryRoutes;
