const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 8, select: false },
  role: { type: String, enum: ['customer', 'staff', 'admin'], default: 'customer' },
  isActive: { type: Boolean, default: true },
  phone: { type: String, trim: true },
  address: { type: String, trim: true },
  country: { type: String, trim: true },
  idType: { type: String, enum: ['nic', 'passport'], select: false },
  idNumber: { type: String, trim: true, uppercase: true, select: false },
  idPhotos: { type: [String], select: false },
}, { timestamps: true });

// Hash the password before saving.
userSchema.pre('save', async function () {
  if (this.isModified('password')) this.password = await bcrypt.hash(this.password, 12);
});
userSchema.methods.matchPassword = function (plain) { return bcrypt.compare(plain, this.password); };

module.exports = mongoose.model('User', userSchema);