const express = require('express');
const router = express.Router();
const reservationController = require('../controllers/reservationController');
const { requireAuth } = require('../middleware/auth');

router.use(requireAuth);

router.get('/', reservationController.getReservations);
router.get('/:id', reservationController.getReservation);
router.post('/', reservationController.createReservation);
router.put('/:id/checkin', reservationController.checkIn);
router.put('/:id/checkout', reservationController.checkOut);
router.put('/:id', reservationController.updateReservation);
router.delete('/:id', reservationController.cancelReservation);

module.exports = router;
