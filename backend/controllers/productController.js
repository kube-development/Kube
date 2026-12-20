/**
 * HTTP controller for appliance catalog CRUD routes (F2 / US-02).
 */
class ProductController {
  /**
   * @param {import('../services/productService')} productService
   */
  constructor(productService) {
    this.productService = productService;
  }

  list = async (req, res) => {
    const products = await this.productService.listProducts(req.query);
    return res.status(200).json(products);
  };

  create = async (req, res) => {
    const created = await this.productService.addProduct(req.body);
    return res.status(201).json(created);
  };

  update = async (req, res) => {
    const result = await this.productService.updateProduct(req.params.id, req.body);
    return res.status(200).json(result);
  };

  remove = async (req, res) => {
    const result = await this.productService.removeProduct(req.params.id);
    return res.status(200).json(result);
  };
}

module.exports = ProductController;
