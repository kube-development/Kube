/**
 * HTTP controller for authentication routes (F1 / US-01).
 */
class AuthController {
  /**
   * @param {import('../services/authService')} authService
   */
  constructor(authService) {
    this.authService = authService;
  }

  login = async (req, res) => {
    const result = await this.authService.authenticate(req.body);
    return res.status(200).json(result);
  };

  logout = async (_req, res) => {
    const result = this.authService.logout();
    return res.status(200).json(result);
  };
}

module.exports = AuthController;
