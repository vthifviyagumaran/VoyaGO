const router = require('express').Router();
const c = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.use(protect, authorize('admin'));
router.route('/').get(c.getUsers).post(c.createUser);
router.get('/:id', c.getCustomer);
router.get('/:id/id-photo/:index', c.getCustomerIdPhoto);

module.exports = router;
