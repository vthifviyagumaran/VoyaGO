const router = require('express').Router();
const c = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { uploadIdPhotos } = require('../middleware/uploadMiddleware');
const p = require('../controllers/profileController');

// auth routes
router.post('/register', uploadIdPhotos, c.register);
router.post('/login', c.login);
router.get('/me', protect, c.getMe);


// profile routes
router.get('/profile', protect, p.getProfile);
router.put('/profile', protect, uploadIdPhotos, p.updateProfile);
router.get('/profile/id-photo/:index', protect, p.getMyIdPhoto);

module.exports = router;