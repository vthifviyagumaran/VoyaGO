// Authorization: use after protect, e.g. authorize('staff', 'admin').
exports.authorize = (...roles) => (req, res, next) =>
  roles.includes(req.user.role) ? next() : res.status(403).json({ message: 'Access denied' });
