const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const { idTypeFor, validateDetails, removeIdFiles } = require('../utils/customerDetails');

const publicUser = (u) => ({
  id: u._id, name: u.name, email: u.email, role: u.role,
  phone: u.phone, address: u.address, country: u.country,
});
const isText = (...values) => values.every((v) => typeof v === 'string' && v.trim());

// Public registration always creates a customer; any "role" in the body is ignored.
exports.register = async (req, res) => {
  const files = Object.values(req.files || {}).flat();
  const removeFiles = () => removeIdFiles(files.map((f) => f.filename));
  const fail = async (status, message) => {
    await removeFiles();
    res.status(status).json({ message });
  };

  const { name, email, password, phone, address, country, nicNumber, passportNumber } = req.body || {};
  if (!isText(name, email, password, phone, address, country)) return fail(400, 'All fields are required');
  if (password.length < 8) return fail(400, 'Password must be at least 8 characters');

  const idType = idTypeFor(country);
  const idNumber = String((idType === 'nic' ? nicNumber : passportNumber) || '').trim();
  const invalid = validateDetails(phone, idType, idNumber);
  if (invalid) return fail(400, invalid);

  const photos = idType === 'nic'
    ? [...(req.files?.nicFront || []), ...(req.files?.nicBack || [])]
    : req.files?.passportPhotos || [];
  if (idType === 'nic' && photos.length !== 2) return fail(400, 'Upload both front and back images of your NIC');
  if (!photos.length) return fail(400, 'Upload at least one passport image');

  try {
    if (await User.exists({ email: email.toLowerCase().trim() })) return fail(409, 'Email is already registered');

    const user = await User.create({
      name, email, password, phone, address, country,
      idType,
      idNumber,
      idPhotos: photos.map((f) => f.filename),
    });

    // Remove anything uploaded for the other ID type.
    await removeIdFiles(files.filter((f) => !photos.includes(f)).map((f) => f.filename));
    res.status(201).json({ token: generateToken(user), user: publicUser(user) });
  } catch (err) {
    await removeFiles();
    throw err;
  }
};

exports.login = async (req, res) => {
  const { email, password } = req.body || {};
  if (!isText(email, password)) return res.status(400).json({ message: 'Email and password are required' });
  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
  if (!user || !user.isActive || !(await user.matchPassword(password))) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }
  res.json({ token: generateToken(user), user: publicUser(user) });
};

exports.getMe = (req, res) => res.json({ user: publicUser(req.user) });