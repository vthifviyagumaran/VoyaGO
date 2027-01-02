const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');

const root = path.join(__dirname, '..', 'uploads');
// NIC/passport photos are private, so they stay outside the uploads folder.
const ID_DIR = path.join(__dirname, '..', 'private_uploads', 'ids');
const types = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };

const createUpload = (dir, limits) => {
  fs.mkdirSync(dir, { recursive: true });
  return multer({
    storage: multer.diskStorage({
      destination: dir,
      filename: (req, file, cb) => cb(null, crypto.randomUUID() + types[file.mimetype]),
    }),
    limits,
    fileFilter: (req, file, cb) => (types[file.mimetype]
      ? cb(null, true)
      : cb(Object.assign(new Error('Only JPG, PNG or WEBP images are allowed'), { status: 400 }))),
  });
};

// Turns Multer errors (too large, too many files) into 400 responses.
const handle = (upload) => (req, res, next) => upload(req, res, (err) => {
  if (err && !err.status) err.status = 400;
  next(err);
});

// Creates an upload middleware that saves images into uploads/<folder>.
const imageUpload = (folder) => handle(
  createUpload(path.join(root, folder), { fileSize: 3 * 1024 * 1024, files: 5 }).array('images', 5),
);

exports.carImages = imageUpload('cars');
exports.hotelImages = imageUpload('hotels');
exports.packageImages = imageUpload('packages');

// Customer registration: NIC (front, back) or passport (1-2 images).
exports.uploadIdPhotos = handle(
  createUpload(ID_DIR, { fileSize: 5 * 1024 * 1024, files: 4 }).fields([
    { name: 'nicFront', maxCount: 1 },
    { name: 'nicBack', maxCount: 1 },
    { name: 'passportPhotos', maxCount: 2 },
  ]),
);
exports.ID_DIR = ID_DIR;

// Works for any folder: /uploads/<folder>/<file>
exports.deleteImages = (urls = []) => Promise.all(
  urls.map((url) => {
    const file = path.join(root, path.basename(path.dirname(url)), path.basename(url));
    return fs.promises.unlink(file).catch(() => {});
  }),
);