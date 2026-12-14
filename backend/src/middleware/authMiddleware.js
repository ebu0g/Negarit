// src/middleware/authMiddleware.js
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { JWT_SECRET } = process.env;

// ------------------- AUTH MIDDLEWARE -------------------
// Verifies JWT and attaches user info to req.user
exports.authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    if (!authHeader) {
      console.warn('Authorization header missing');
      return res.status(401).json({ success: false, message: 'Authorization header missing' });
    }

    // Expect format: "Bearer <token>"
    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      console.warn('Authorization header format is invalid:', authHeader);
      return res.status(401).json({ success: false, message: 'Invalid authorization header format' });
    }

    const token = parts[1];
    if (!token) {
      console.warn('Token missing in authorization header');
      return res.status(401).json({ success: false, message: 'Token missing' });
    }

    // Verify JWT
    let decoded;
    try {
      decoded = jwt.verify(token, JWT_SECRET);
    } catch (err) {
      console.error('JWT verification failed:', err.message);
      return res.status(401).json({ success: false, message: 'Invalid or expired token' });
    }

    if (!decoded.id) {
      return res.status(401).json({ success: false, message: 'Invalid token payload' });
    }

    // Fetch user from DB using Sequelize
    const user = await User.findByPk(decoded.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    req.user = user; // attach full user object
    next();
  } catch (err) {
    console.error('AuthMiddleware unexpected error:', err);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

// ------------------- ROLE MIDDLEWARE -------------------
exports.roleMiddleware = (allowedRoles = []) => {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ success: false, message: 'User not authenticated' });
    if (!allowedRoles.includes(req.user.role)) return res.status(403).json({ success: false, message: 'Access denied' });
    next();
  };
};
