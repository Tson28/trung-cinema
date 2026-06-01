const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/booking.controller');
const { authenticate, optionalAuth } = require('../middlewares/auth.middleware');
const { validate, bookingValidation } = require('../validations/validation');

router.post('/', authenticate, validate(bookingValidation), bookingController.createBooking);
router.post('/confirm-payment', authenticate, bookingController.confirmPayment);
router.get('/my-bookings', authenticate, bookingController.getUserBookings);
router.get('/code/:code', bookingController.getBookingByCode);
router.get('/:id', bookingController.getBookingById);
router.put('/:id/cancel', authenticate, bookingController.cancelBooking);

module.exports = router;
