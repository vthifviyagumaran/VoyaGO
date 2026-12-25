const mongoose = require('mongoose');

const text = { type: String, required: true, trim: true };
const count = { type: Number, required: true, min: 1 };

const schema = new mongoose.Schema({
  name: text,
  location: text,
  contactNumber: text,
  roomType: { type: String, enum: ['Single', 'Double', 'Family', 'Suite', 'Villa'], required: true },
  maxPersons: count,
  bedrooms: count,
  bathrooms: count,
  pricePerDay: { type: Number, required: true, min: 1 },
  status: { type: String, enum: ['available', 'booked'], default: 'available' },
  airConditioned: { type: Boolean, default: false },
  wifi: { type: Boolean, default: false },
  breakfast: { type: Boolean, default: false },
  parking: { type: Boolean, default: false },
  description: { type: String, trim: true, maxlength: 1000 },
  images: {
    type: [String],
    validate: { validator: (v) => v.length >= 1 && v.length <= 5, message: 'Add 1 to 5 hotel images' },
  },
}, { timestamps: true });

module.exports = mongoose.model('Hotel', schema);