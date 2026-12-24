const mongoose = require('mongoose');

const text = { type: String, required: true, trim: true };
const amount = { type: Number, required: true, min: 0 };
const optionalAmount = { type: Number, default: 0, min: 0 };

const schema = new mongoose.Schema({
  brand: text,
  model: text,
  registrationNumber: { ...text, unique: true, uppercase: true },
  year: { type: Number, required: true, min: 1990, max: 2100 },
  type: { type: String, enum: ['Hatchback', 'Sedan', 'SUV', 'Van', 'Luxury'], required: true },
  transmission: { type: String, enum: ['Automatic', 'Manual'], required: true },
  fuelType: { type: String, enum: ['Petrol', 'Diesel', 'Hybrid', 'Electric'], required: true },
  seats: { ...amount, min: 1 },
  luggage: optionalAmount,
  airConditioned: { type: Boolean, default: true },
  pricePerDay: { ...amount, min: 1 },
  deposit: optionalAmount,
  kmPerDay: optionalAmount, // 0 = unlimited
  extraKmCharge: optionalAmount,
  driverAvailable: { type: Boolean, default: false },
  driverChargePerDay: optionalAmount,
  minDays: { type: Number, default: 1, min: 1 },
  maxDays: {
    type: Number, default: 30, min: 1,
    validate: { validator(v) { return v >= this.minDays; }, message: 'Maximum days must not be less than minimum days' },
  },
  location: text,
  description: { type: String, trim: true, maxlength: 1000 },
  status: { type: String, enum: ['available', 'rented', 'maintenance'], default: 'available' },
  images: {
    type: [String],
    validate: { validator: (v) => v.length >= 1 && v.length <= 5, message: 'Add 1 to 5 car images' },
  },
}, { timestamps: true });

module.exports = mongoose.model('Car', schema);