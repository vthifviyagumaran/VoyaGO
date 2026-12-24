const mongoose = require('mongoose');

// Starter schema: extend with more fields as features are built.
const schema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  district: { type: String, required: true, trim: true },
  description: String,
  imageUrl: String,
}, { timestamps: true });

module.exports = mongoose.model('Destination', schema);
