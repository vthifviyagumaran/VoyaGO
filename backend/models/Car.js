const mongoose = require('mongoose');

// Starter schema: extend with more fields as features are built.
const schema = new mongoose.Schema({
  brand: { type: String, required: true, trim: true },
  model: { type: String, required: true, trim: true },
  seats: { type: Number, required: true, min: 0 },
  pricePerDay: { type: Number, required: true, min: 0 },
  isAvailable: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Car', schema);
