const router = require('express').Router();
const c = require('../controllers/carController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const { carImages } = require('../middleware/uploadMiddleware');

// Anyone can browse; only staff and admin can change records.
// Auth runs before the upload so strangers cannot save files.
const manage = [protect, authorize('staff', 'admin')];
router.route('/').get(c.list).post(manage, carImages, c.create);
router.route('/:id').get(c.getOne).put(manage, carImages, c.update).delete(manage, c.remove);

module.exports = router;