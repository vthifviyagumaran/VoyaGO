const mongoose = require('mongoose');

// Starter schema: extend with more fields as features are built.
const schema = new mongoose.Schema({
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  subject: { type: String, required: true, trim: true },
  message: { type: String, required: true, trim: true },
  reply: String,
  status: { type: String, enum: ['open', 'answered', 'closed'], default: 'open' },
}, { timestamps: true });

module.exports = mongoose.model('Enquiry', schema);
