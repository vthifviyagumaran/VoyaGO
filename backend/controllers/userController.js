const User = require('../models/User');

// Admin only: list users, optionally filtered by ?role=
exports.getUsers = async (req, res) => {
  const { role } = req.query;
  res.json(await User.find(typeof role === 'string' ? { role } : {}));
};

// Admin only: create a staff or admin account.
exports.createUser = async (req, res) => {
  const { name, email, password, role } = req.body || {};
  if (!['staff', 'admin'].includes(role)) return res.status(400).json({ message: 'Role must be staff or admin' });
  const user = await User.create({ name, email, password, role });
  res.status(201).json({ id: user._id, name: user.name, email: user.email, role: user.role });
};
