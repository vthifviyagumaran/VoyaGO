const Destination = require('../models/Destination');

// Lists records.
exports.list = async (req, res) => res.json(await Destination.find());

// Placeholders: business logic comes in the next stage.
exports.create = (req, res) => res.status(501).json({ message: 'Not implemented yet' });
exports.update = (req, res) => res.status(501).json({ message: 'Not implemented yet' });
exports.remove = (req, res) => res.status(501).json({ message: 'Not implemented yet' });
