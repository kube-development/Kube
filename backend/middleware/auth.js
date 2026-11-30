const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'kube_super_secret_key_2026';

function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'دسترسی غیرمجاز: لطفاً ابتدا وارد سامانه شوید.' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'توکن نامعتبر یا منقضی شده است.' });
    }
    req.user = user;
    next();
  });
}

module.exports = { authenticateToken, JWT_SECRET };