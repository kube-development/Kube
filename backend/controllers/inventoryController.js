/**
 * HTTP controller for live inventory, physical items, and transaction logs (US-05).
 */
class InventoryController {
  /**
   * @param {import('../services/inventoryService')} inventoryService
   */
  constructor(inventoryService) {
    this.inventoryService = inventoryService;
  }

  summary = async (req, res) => {
    const result = await this.inventoryService.getInventorySummary(req.query);
    return res.status(200).json(result);
  };

  items = async (req, res) => {
    const result = await this.inventoryService.getInventoryItems(req.query);
    return res.status(200).json(result);
  };

  transactions = async (req, res) => {
    const result = await this.inventoryService.getTransactionLogs(req.query);
    return res.status(200).json(result);
  };
}

module.exports = InventoryController;
