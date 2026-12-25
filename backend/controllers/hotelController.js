const Hotel = require('../models/Hotel');
const { deleteImages } = require('../middleware/uploadMiddleware');

// Only these fields can be set from the request.
const FIELDS = ['name', 'location', 'contactNumber', 'roomType', 'maxPersons', 'bedrooms', 'bathrooms',
  'pricePerDay', 'status', 'airConditioned', 'wifi', 'breakfast', 'parking', 'description'];

const pick = (body = {}) => Object.fromEntries(FIELDS.filter((f) => body[f] !== undefined).map((f) => [f, body[f]]));
const uploaded = (req) => (req.files || []).map((f) => `/uploads/hotels/${f.filename}`);
const missing = (res) => res.status(404).json({ message: 'Hotel not found' });

exports.list = async (req, res) => res.json(await Hotel.find().sort('-createdAt'));

exports.getOne = async (req, res) => {
  const hotel = await Hotel.findById(req.params.id);
  return hotel ? res.json(hotel) : missing(res);
};

exports.create = async (req, res) => {
  try {
    res.status(201).json(await Hotel.create({ ...pick(req.body), images: uploaded(req) }));
  } catch (err) {
    await deleteImages(uploaded(req));
    throw err;
  }
};

exports.update = async (req, res) => {
  const added = uploaded(req);
  try {
    const hotel = await Hotel.findById(req.params.id);
    if (!hotel) {
      await deleteImages(added);
      return missing(res);
    }
    const before = [...hotel.images];
    const keep = req.body?.keepImages ? JSON.parse(req.body.keepImages) : before;
    hotel.set({ ...pick(req.body), images: [...before.filter((i) => keep.includes(i)), ...added] });
    await hotel.save();
    await deleteImages(before.filter((i) => !hotel.images.includes(i)));
    res.json(hotel);
  } catch (err) {
    await deleteImages(added);
    throw err;
  }
};

exports.remove = async (req, res) => {
  const hotel = await Hotel.findByIdAndDelete(req.params.id);
  if (!hotel) return missing(res);
  await deleteImages(hotel.images);
  res.json({ message: 'Hotel deleted' });
};