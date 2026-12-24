const router = require('express').Router();
const c = require('../controllers/destinationController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

// Anyone can browse; only staff and admin can change records.
const manage = [protect, authorize('staff', 'admin')];
router.route('/').get(c.list).post(manage, c.create);
router.route('/:id').put(manage, c.update).delete(manage, c.remove);

module.exports = router;
