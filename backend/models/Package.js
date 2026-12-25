const mongoose = require('mongoose');

const text = { type: String, required: true, trim: true };
const longText = { type: String, trim: true, maxlength: 3000 };

const schema = new mongoose.Schema({
  title: text,
  destinations: text,
  category: { type: String, enum: ['Adventure', 'Beach', 'Cultural', 'Wildlife', 'Hill Country', 'Honeymoon', 'Family'], required: true },
  durationDays: { type: Number, required: true, min: 1 },
  durationNights: { type: Number, required: true, min: 0 },
  price: { type: Number, required: true, min: 1 }, // per person
  maxPersons: { type: Number, required: true, min: 1 },
  startLocation: text,
  transport: { type: String, enum: ['Car', 'Van', 'Bus', 'Train', 'Not included'], default: 'Van' },
  meals: { type: String, enum: ['None', 'Breakfast', 'Half board', 'Full board'], default: 'Breakfast' },
  status: { type: String, enum: ['available', 'unavailable'], default: 'available' },
  description: longText,
  itinerary: longText,
  included: longText,
  excluded: longText,
  images: {
    type: [String],
    validate: { validator: (v) => v.length >= 1 && v.length <= 5, message: 'Add 1 to 5 package images' },
  },
}, { timestamps: true });

module.exports = mongoose.model('Package', schema);