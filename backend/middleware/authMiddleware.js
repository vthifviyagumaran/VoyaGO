const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Authentication: verifies the "Bearer <token>" header and loads the user.
exports.protect = async (req, res, next) => {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return res.status(401).json({ message: 'Not authenticated' });
  try {
    const { id } = jwt.verify(header.slice(7), process.env.JWT_SECRET);
    req.user = await User.findById(id);
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
  if (!req.user || !req.user.isActive) return res.status(401).json({ message: 'Account unavailable' });
  next();
};
