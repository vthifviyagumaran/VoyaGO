const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');

const dir = path.join(__dirname, '..', 'uploads', 'cars');
fs.mkdirSync(dir, { recursive: true });

const types = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };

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
exports.carImages = (req, res, next) => upload(req, res, (err) => {
  if (err && !err.status) err.status = 400;
  next(err);
});

exports.deleteImages = (urls = []) => Promise.all(
  urls.map((url) => fs.promises.unlink(path.join(dir, path.basename(url))).catch(() => {})),
);