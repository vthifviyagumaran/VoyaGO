const Package = require('../models/Package');

// Lists records.
exports.list = async (req, res) => res.json(await Package.find());

// Placeholders: business logic comes in the next stage.
exports.create = (req, res) => res.status(501).json({ message: 'Not implemented yet' });
exports.update = (req, res) => res.status(501).json({ message: 'Not implemented yet' });
exports.remove = (req, res) => res.status(501).json({ message: 'Not implemented yet' });
