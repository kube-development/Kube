/**
 * HTTP controller for outbound dispatch voucher registration (F4 / US-04).
 */
class OutboundController {
  /**
   * @param {import('../services/outboundService')} outboundService
   */
  constructor(outboundService) {
    this.outboundService = outboundService;
  }

  register = async (req, res) => {
    const result = await this.outboundService.registerOutbound(req.body, req.user.id);
    return res.status(200).json(result);
  };
}

module.exports = OutboundController;
