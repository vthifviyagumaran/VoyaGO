const router = require('express').Router();
const c = require('../controllers/packageBookingController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.use(protect);
router.post('/', authorize('customer'), c.createBooking);
router.get('/my', authorize('customer'), c.getMyBookings);
router.get('/', authorize('staff', 'admin'), c.getAllBookings);
router.patch('/:id', authorize('staff', 'admin'), c.updateBookingStatus);

module.exports = router;