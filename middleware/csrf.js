// Simple CSRF protection using double submit cookie pattern
const crypto = require('crypto');

const generateCSRFToken = () => {
  return crypto.randomBytes(32).toString('hex');
};

const csrfProtection = (req, res, next) => {
  // Skip CSRF for GET requests and API endpoints that don't modify state
  if (req.method === 'GET' || req.path.startsWith('/api/auth/me')) {
    return next();
  }

  const token = req.headers['x-csrf-token'] || req.body._csrf;
  const cookieToken = req.cookies['csrf-token'];

  if (!token || !cookieToken || token !== cookieToken) {
    return res.status(403).json({ error: 'Invalid CSRF token' });
  }

  next();
};

const setCSRFToken = (req, res, next) => {
  if (!req.cookies['csrf-token']) {
    const token = generateCSRFToken();
    res.cookie('csrf-token', token, { 
      httpOnly: false, 
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict'
    });
  }
  next();
};

module.exports = {
  csrfProtection,
  setCSRFToken,
  generateCSRFToken
};