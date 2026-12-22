/**
 * HTTP controller for inbound waybill registration (F3 / US-03).
 */
class InboundController {
  /**
   * @param {import('../services/inboundService')} inboundService
   */
  constructor(inboundService) {
    this.inboundService = inboundService;
  }

  register = async (req, res) => {
    const result = await this.inboundService.registerInbound(req.body, req.user.id);
    return res.status(201).json(result);
  };
}

module.exports = InboundController;
