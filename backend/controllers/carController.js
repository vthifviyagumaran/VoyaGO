const Car = require('../models/Car');
const { deleteImages } = require('../middleware/uploadMiddleware');

// Only these fields can be set from the request.
const FIELDS = ['brand', 'model', 'registrationNumber', 'year', 'type', 'transmission', 'fuelType', 'seats',
  'luggage', 'airConditioned', 'pricePerDay', 'deposit', 'kmPerDay', 'extraKmCharge', 'driverAvailable',
  'driverChargePerDay', 'minDays', 'maxDays', 'location', 'description', 'status'];

const pick = (body = {}) => Object.fromEntries(FIELDS.filter((f) => body[f] !== undefined).map((f) => [f, body[f]]));
const uploaded = (req) => (req.files || []).map((f) => `/uploads/cars/${f.filename}`);
const missing = (res) => res.status(404).json({ message: 'Car not found' });

exports.list = async (req, res) => res.json(await Car.find().sort('-createdAt'));

exports.getOne = async (req, res) => {
  const car = await Car.findById(req.params.id);
  return car ? res.json(car) : missing(res);
};

exports.create = async (req, res) => {
  try {
    res.status(201).json(await Car.create({ ...pick(req.body), images: uploaded(req) }));
  } catch (err) {
    await deleteImages(uploaded(req)); // do not leave unused files behind
    throw err;
  }
};

exports.update = async (req, res) => {
  const added = uploaded(req);
  try {
    const car = await Car.findById(req.params.id);
    if (!car) {
      await deleteImages(added);
      return missing(res);
    }
    const before = [...car.images];
    // keepImages: JSON array of the existing images the user did not remove.
    const keep = req.body?.keepImages ? JSON.parse(req.body.keepImages) : before;
    car.set({ ...pick(req.body), images: [...before.filter((i) => keep.includes(i)), ...added] });
    await car.save();
    await deleteImages(before.filter((i) => !car.images.includes(i)));
    res.json(car);
  } catch (err) {
    await deleteImages(added);
    throw err;
  }
};

exports.remove = async (req, res) => {
  const car = await Car.findByIdAndDelete(req.params.id);
  if (!car) return missing(res);
  await deleteImages(car.images);
  res.json({ message: 'Car deleted' });
};