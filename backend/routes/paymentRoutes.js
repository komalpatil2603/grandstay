const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const { requireAuth } = require('../middleware/auth');

router.use(requireAuth);

router.get('/', paymentController.getPayments);
router.get('/summary', paymentController.getPaymentSummary);
router.get('/reservation/:reservationId', paymentController.getPaymentsByReservation);
router.post('/', paymentController.createPayment);
router.delete('/:id', paymentController.deletePayment);

module.exports = router;
