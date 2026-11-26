const crypto = require('crypto');

const activeTokens = {};

function createToken(adminId) {
  const token = crypto.randomBytes(32).toString('hex');
  activeTokens[token] = adminId;
  return token;
}

function removeToken(token) {
  delete activeTokens[token];
}

function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';

  if (!header.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Please log in first' });
  }

  const token = header.slice(7);

  if (!activeTokens[token]) {
    return res.status(401).json({ message: 'Session expired, please log in again' });
  }

  req.adminId = activeTokens[token];
  next();
}

module.exports = { createToken, removeToken, requireAuth };
