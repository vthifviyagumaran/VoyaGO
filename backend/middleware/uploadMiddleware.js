const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');

const root = path.join(__dirname, '..', 'uploads');
const types = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };

// Creates an upload middleware that saves images into uploads/<folder>.
const imageUpload = (folder) => {
  const dir = path.join(root, folder);
  fs.mkdirSync(dir, { recursive: true });

  const upload = multer({
    storage: multer.diskStorage({
      destination: dir,
      filename: (req, file, cb) => cb(null, crypto.randomUUID() + types[file.mimetype]),
    }),
    limits: { fileSize: 3 * 1024 * 1024, files: 5 },
    fileFilter: (req, file, cb) => (types[file.mimetype]
      ? cb(null, true)
      : cb(Object.assign(new Error('Only JPG, PNG or WEBP images are allowed'), { status: 400 }))),
  }).array('images', 5);

  // Turns Multer errors (too large, too many files) into 400 responses.
  return (req, res, next) => upload(req, res, (err) => {
    if (err && !err.status) err.status = 400;
    next(err);
  });
};

exports.carImages = imageUpload('cars');
exports.hotelImages = imageUpload('hotels');
exports.packageImages = imageUpload('packages');

// Works for any folder: /uploads/<folder>/<file>
exports.deleteImages = (urls = []) => Promise.all(
  urls.map((url) => {
    const file = path.join(root, path.basename(path.dirname(url)), path.basename(url));
    return fs.promises.unlink(file).catch(() => {});
  }),
);