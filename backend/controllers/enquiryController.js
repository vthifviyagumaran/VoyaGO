const Enquiry = require('../models/Enquiry');

// Lists records (customers see only their own).
exports.list = async (req, res) => res.json(await Enquiry.find(req.user.role === 'customer' ? { customer: req.user._id } : {}));

// Placeholders: business logic comes in the next stage.
exports.create = (req, res) => res.status(501).json({ message: 'Not implemented yet' });
exports.update = (req, res) => res.status(501).json({ message: 'Not implemented yet' });
exports.remove = (req, res) => res.status(501).json({ message: 'Not implemented yet' });
