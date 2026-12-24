const mongoose = require('mongoose');

// Starter schema: extend with more fields as features are built.
const schema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  destination: { type: mongoose.Schema.Types.ObjectId, ref: 'Destination' },
  durationDays: { type: Number, required: true, min: 0 },
  price: { type: Number, required: true, min: 0 },
  description: String,
}, { timestamps: true });

module.exports = mongoose.model('Package', schema);
