const router = require('express').Router();
const c = require('../controllers/packageController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const { packageImages } = require('../middleware/uploadMiddleware');

// Anyone can browse; only staff and admin can change records.
const manage = [protect, authorize('staff', 'admin')];
router.route('/').get(c.list).post(manage, packageImages, c.create);
router.route('/:id').get(c.getOne).put(manage, packageImages, c.update).delete(manage, c.remove);

module.exports = router;