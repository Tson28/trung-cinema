const express = require('express');
const router = express.Router();
const movieController = require('../controllers/movie.controller');
const { authenticate, authorize, optionalAuth } = require('../middlewares/auth.middleware');
const { validate, movieValidation, mongoIdValidation } = require('../validations/validation');

router.get('/', movieController.getMovies);
router.get('/genres', movieController.getGenres);
router.get('/featured', movieController.getFeaturedMovies);
router.get('/upcoming', movieController.getUpcomingMovies);
router.get('/now-showing', movieController.getMovies);
router.get('/coming-soon', movieController.getMovies);

// IMPORTANT: slug route must come BEFORE /:id route to avoid matching "slug" as an ID
router.get('/slug/:slug', optionalAuth, movieController.getMovieBySlug);

router.get('/:id', optionalAuth, movieController.getMovieById);

router.post('/', authenticate, authorize('admin'), validate(movieValidation), movieController.createMovie);
router.put('/:id', authenticate, authorize('admin'), validate(mongoIdValidation), movieController.updateMovie);
router.delete('/:id', authenticate, authorize('admin'), validate(mongoIdValidation), movieController.deleteMovie);

module.exports = router;
