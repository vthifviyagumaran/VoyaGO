const User = require('../models/User');
const generateToken = require('../utils/generateToken');

const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role });
const isText = (...values) => values.every((v) => typeof v === 'string' && v.trim());

// Public registration always creates a customer; any "role" in the body is ignored.
exports.register = async (req, res) => {
  const { name, email, password } = req.body || {};
  if (!isText(name, email, password)) return res.status(400).json({ message: 'Name, email and password are required' });
  const user = await User.create({ name, email, password });
  res.status(201).json({ token: generateToken(user), user: publicUser(user) });
};

exports.login = async (req, res) => {
  const { email, password } = req.body || {};
  if (!isText(email, password)) return res.status(400).json({ message: 'Email and password are required' });
  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
  if (!user || !user.isActive || !(await user.matchPassword(password))) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }
  res.json({ token: generateToken(user), user: publicUser(user) });
};

exports.getMe = (req, res) => res.json({ user: publicUser(req.user) });
