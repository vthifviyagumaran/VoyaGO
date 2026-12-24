const mongoose = require('mongoose');

// Starter schema: extend with more fields as features are built.
const schema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  location: { type: String, required: true, trim: true },
  pricePerNight: { type: Number, required: true, min: 0 },
  description: String,
}, { timestamps: true });

module.exports = mongoose.model('Hotel', schema);
