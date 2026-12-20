/**
 * HTTP controller for product category routes.
 */
class CategoryController {
  /**
   * @param {import('../services/categoryService')} categoryService
   */
  constructor(categoryService) {
    this.categoryService = categoryService;
  }

  list = async (_req, res) => {
    const categories = await this.categoryService.listCategories();
    return res.status(200).json(categories);
  };

  create = async (req, res) => {
    const created = await this.categoryService.createCategory(req.body);
    return res.status(201).json(created);
  };
}

module.exports = CategoryController;
