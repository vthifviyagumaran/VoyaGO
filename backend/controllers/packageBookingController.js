const mongoose = require('mongoose');
const Package = require('../models/Package');
const PackageBooking = require('../models/PackageBooking');

exports.createBooking = async (req, res) => {
  try {
    const { packageId, persons, travelDate, phone } = req.body;

    if (!mongoose.isValidObjectId(packageId)) {
      return res.status(400).json({ message: 'Invalid package.' });
    }
    const pkg = await Package.findById(packageId);
    if (!pkg) return res.status(404).json({ message: 'Package not found.' });
    if (pkg.status !== 'available') {
      return res.status(400).json({ message: 'This package is not available.' });
    }

    const count = Number(persons);
    if (!Number.isInteger(count) || count < 1 || count > pkg.maxPersons) {
      return res.status(400).json({ message: `Enter 1 to ${pkg.maxPersons} persons.` });
    }

    // Both are YYYY-MM-DD, so they can be compared as text
    const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Colombo' });
    if (!/^\d{4}-\d{2}-\d{2}$/.test(travelDate) || travelDate <= today) {
      return res.status(400).json({ message: 'Choose a future travel date.' });
    }

    if (!/^\+?\d{9,15}$/.test(String(phone || '').trim())) {
      return res.status(400).json({ message: 'Enter a valid phone number.' });
    }

    const booking = await PackageBooking.create({
      user: req.user._id,
      package: pkg._id,
      persons: count,
      travelDate,
      phone,
      totalPrice: pkg.price * count,
    });

    res.status(201).json(booking);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getMyBookings = async (req, res) => {
  try {
    const bookings = await PackageBooking.find({ user: req.user._id })
      .populate('package', 'title destinations images')
      .sort('-createdAt');
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getAllBookings = async (req, res) => {
  try {
    const bookings = await PackageBooking.find()
      .populate('user', 'name email')
      .populate('package', 'title price')
      .sort('-createdAt');
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!['pending', 'confirmed', 'cancelled'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status.' });
    }
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid booking.' });
    }
    const booking = await PackageBooking.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!booking) return res.status(404).json({ message: 'Booking not found.' });
    res.json(booking);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};