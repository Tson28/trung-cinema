const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { validate, registerValidation, loginValidation } = require('../validations/validation');

router.post('/register', validate(registerValidation), authController.register);
router.post('/login', validate(loginValidation), authController.login);
router.post('/logout', authenticate, authController.logout);
router.post('/refresh', authController.refreshToken);
router.post('/become-admin', authenticate, authController.becomeAdmin);
router.get('/me', authenticate, authController.getMe);
router.put('/profile', authenticate, authController.updateProfile);
router.put('/change-password', authenticate, authController.changePassword);
router.get('/favorites', authenticate, authController.getFavorites);
router.post('/favorites/:movieId', authenticate, authController.addFavorite);
router.delete('/favorites/:movieId', authenticate, authController.removeFavorite);

module.exports = router;
