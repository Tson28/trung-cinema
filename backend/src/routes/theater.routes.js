const express = require('express');
const router = express.Router();
const theaterController = require('../controllers/theater.controller');
const { authenticate, authorize } = require('../middlewares/auth.middleware');
const { validate, theaterValidation, mongoIdValidation } = require('../validations/validation');

router.get('/', theaterController.getTheaters);
router.get('/:id', theaterController.getTheaterById);

router.post('/', authenticate, authorize('admin'), validate(theaterValidation), theaterController.createTheater);
router.put('/:id', authenticate, authorize('admin'), validate(mongoIdValidation), theaterController.updateTheater);
router.delete('/:id', authenticate, authorize('admin'), validate(mongoIdValidation), theaterController.deleteTheater);

module.exports = router;
