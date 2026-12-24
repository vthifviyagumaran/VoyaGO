const router = require('express').Router();
const c = require('../controllers/travelBookingController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.use(protect);
router.route('/').get(c.list).post(authorize('customer'), c.create);
router.put('/:id', authorize('staff', 'admin'), c.update);
router.delete('/:id', authorize('admin'), c.remove);

module.exports = router;
