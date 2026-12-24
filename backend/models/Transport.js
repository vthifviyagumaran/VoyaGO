const mongoose = require('mongoose');

// Starter schema: extend with more fields as features are built.
const schema = new mongoose.Schema({
  type: { type: String, required: true, trim: true },
  route: { type: String, required: true, trim: true },
  price: { type: Number, required: true, min: 0 },
}, { timestamps: true });

module.exports = mongoose.model('Transport', schema);
