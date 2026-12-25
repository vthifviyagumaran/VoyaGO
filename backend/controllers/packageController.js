const Package = require('../models/Package');
const { deleteImages } = require('../middleware/uploadMiddleware');

// Only these fields can be set from the request.
const FIELDS = ['title', 'destinations', 'category', 'durationDays', 'durationNights', 'price', 'maxPersons',
  'startLocation', 'transport', 'meals', 'status', 'description', 'itinerary', 'included', 'excluded'];

const pick = (body = {}) => Object.fromEntries(FIELDS.filter((f) => body[f] !== undefined).map((f) => [f, body[f]]));
const uploaded = (req) => (req.files || []).map((f) => `/uploads/packages/${f.filename}`);
const missing = (res) => res.status(404).json({ message: 'Package not found' });

exports.list = async (req, res) => res.json(await Package.find().sort('-createdAt'));

exports.getOne = async (req, res) => {
  const pkg = await Package.findById(req.params.id);
  return pkg ? res.json(pkg) : missing(res);
};

exports.create = async (req, res) => {
  try {
    res.status(201).json(await Package.create({ ...pick(req.body), images: uploaded(req) }));
  } catch (err) {
    await deleteImages(uploaded(req));
    throw err;
  }
};

exports.update = async (req, res) => {
  const added = uploaded(req);
  try {
    const pkg = await Package.findById(req.params.id);
    if (!pkg) {
      await deleteImages(added);
      return missing(res);
    }
    const before = [...pkg.images];
    const keep = req.body?.keepImages ? JSON.parse(req.body.keepImages) : before;
    pkg.set({ ...pick(req.body), images: [...before.filter((i) => keep.includes(i)), ...added] });
    await pkg.save();
    await deleteImages(before.filter((i) => !pkg.images.includes(i)));
    res.json(pkg);
  } catch (err) {
    await deleteImages(added);
    throw err;
  }
};

exports.remove = async (req, res) => {
  const pkg = await Package.findByIdAndDelete(req.params.id);
  if (!pkg) return missing(res);
  await deleteImages(pkg.images);
  res.json({ message: 'Package deleted' });
};