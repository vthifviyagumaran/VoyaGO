const fs = require('fs/promises');
const path = require('path');
const User = require('../models/User');
const { ID_DIR } = require('../middleware/uploadMiddleware');

const PRIVATE_FIELDS = '+idType +idNumber +idPhotos';

const idTypeFor = (country) => (country.trim().toLowerCase() === 'sri lanka' ? 'nic' : 'passport');

// Returns an error message, or null when the details are valid.
const validateDetails = (phone, idType, idNumber) => {
  if (!/^\+?\d{9,15}$/.test(phone.replace(/[\s-]/g, ''))) return 'Invalid telephone number';
  const pattern = idType === 'nic' ? /^(\d{9}[VX]|\d{12})$/i : /^[A-Z0-9]{6,12}$/i;
  if (!pattern.test(idNumber)) return `Invalid ${idType === 'nic' ? 'NIC' : 'passport'} number`;
  return null;
};

const removeIdFiles = (names) =>
  Promise.all(names.map((n) => fs.unlink(path.join(ID_DIR, n)).catch(() => {})));

const customerDetails = (u) => ({
  name: u.name, email: u.email, phone: u.phone, address: u.address, country: u.country,
  idType: u.idType, idNumber: u.idNumber, photoCount: u.idPhotos?.length || 0,
  updatedAt: u.updatedAt,
});

const sendIdPhoto = async (res, filter, index) => {
  const user = await User.findOne(filter).select('+idPhotos');
  const file = user?.idPhotos?.[Number(index)];
  if (!file) return res.status(404).json({ message: 'Photo not found' });
  res.sendFile(path.join(ID_DIR, file));
};

module.exports = { PRIVATE_FIELDS, idTypeFor, validateDetails, removeIdFiles, customerDetails, sendIdPhoto };