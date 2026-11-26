const express = require('express');
const router = express.Router();
const staffController = require('../controllers/staffController');
const { requireAuth } = require('../middleware/auth');

router.use(requireAuth);

router.get('/', staffController.getStaff);
router.get('/:id', staffController.getStaffMember);
router.post('/', staffController.createStaff);
router.put('/:id', staffController.updateStaff);
router.delete('/:id', staffController.deleteStaff);

module.exports = router;
