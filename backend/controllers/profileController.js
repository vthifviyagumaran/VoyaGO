const User = require('../models/User');
const {
  PRIVATE_FIELDS, idTypeFor, validateDetails, removeIdFiles, customerDetails, sendIdPhoto,
} = require('../utils/customerDetails');

exports.getProfile = async (req, res) => {
  const user = await User.findById(req.user._id).select(PRIVATE_FIELDS);
  res.json({ profile: customerDetails(user) });
};

exports.updateProfile = async (req, res) => {
  const files = req.files || {};
  const uploaded = Object.values(files).flat().map((f) => f.filename);
  const fail = async (message) => {
    await removeIdFiles(uploaded);
    res.status(400).json({ message });
  };

  const body = req.body || {};
  const [name, phone, address, country, idNumber] = ['name', 'phone', 'address', 'country', 'idNumber']
    .map((k) => String(body[k] || '').trim());
  if (!name || !phone || !address || !country || !idNumber) return fail('All fields are required');

  const idType = idTypeFor(country);
  const invalid = validateDetails(phone, idType, idNumber);
  if (invalid) return fail(invalid);

  try {
    const user = await User.findById(req.user._id).select(PRIVATE_FIELDS);
    const old = [...(user.idPhotos || [])];
    let photos = user.idType === idType ? [...old] : [];

    if (idType === 'nic') {
      const front = files.nicFront?.[0].filename || photos[0];
      const back = files.nicBack?.[0].filename || photos[1];
      if (!front || !back) return fail('Upload both front and back images of your NIC');
      photos = [front, back];
    } else {
      const added = (files.passportPhotos || []).map((f) => f.filename);
      if (added.length) photos = added;
      if (!photos.length) return fail('Upload at least one passport image');
    }

    Object.assign(user, { name, phone, address, country, idType, idNumber, idPhotos: photos });
    await user.save();
    await removeIdFiles([...old, ...uploaded].filter((n) => !photos.includes(n)));
    res.json({ profile: customerDetails(user) });
  } catch (err) {
    await removeIdFiles(uploaded);
    throw err;
  }
};

exports.getMyIdPhoto = (req, res) => sendIdPhoto(res, { _id: req.user._id }, req.params.index);