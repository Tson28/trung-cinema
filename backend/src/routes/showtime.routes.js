const express = require('express');
const router = express.Router();
const showtimeController = require('../controllers/showtime.controller');
const { authenticate, authorize, optionalAuth } = require('../middlewares/auth.middleware');
const { validate, showtimeValidation, mongoIdValidation } = require('../validations/validation');

router.get('/', optionalAuth, showtimeController.getShowtimes);
router.get('/movie/:movieId', optionalAuth, showtimeController.getShowtimesByMovie);
router.get('/theater/:theaterId', optionalAuth, showtimeController.getShowtimesByTheater);
// IMPORTANT: /:id/seats must come BEFORE /:id to avoid matching "seats" as an id
router.get('/:id/seats', showtimeController.getLockedSeats);
router.get('/:id', optionalAuth, showtimeController.getShowtimeById);

router.post('/', authenticate, authorize('admin'), validate(showtimeValidation), showtimeController.createShowtime);
router.put('/:id', authenticate, authorize('admin'), validate(mongoIdValidation), showtimeController.updateShowtime);
router.delete('/:id', authenticate, authorize('admin'), validate(mongoIdValidation), showtimeController.deleteShowtime);

router.post('/:id/lock-seats', authenticate, showtimeController.lockSeats);
router.post('/:id/unlock-seats', authenticate, showtimeController.unlockSeats);

module.exports = router;
