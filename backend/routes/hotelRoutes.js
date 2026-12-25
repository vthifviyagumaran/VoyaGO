const router = require('express').Router();
const c = require('../controllers/hotelController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const { hotelImages } = require('../middleware/uploadMiddleware');

// Anyone can browse; only staff and admin can change records.
const manage = [protect, authorize('staff', 'admin')];
router.route('/').get(c.list).post(manage, hotelImages, c.create);
router.route('/:id').get(c.getOne).put(manage, hotelImages, c.update).delete(manage, c.remove);

module.exports = router;