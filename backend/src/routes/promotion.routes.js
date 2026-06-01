const express = require('express');
const router = express.Router();
const promotionController = require('../controllers/promotion.controller');
const { authenticate, authorize } = require('../middlewares/auth.middleware');
const { validate, mongoIdValidation } = require('../validations/validation');

router.get('/', promotionController.getPromotions);
router.get('/active', promotionController.getActivePromotions);
router.get('/:id', promotionController.getPromotionById);
router.post('/validate', promotionController.validatePromotion);

router.post('/', authenticate, authorize('admin'), promotionController.createPromotion);
router.put('/:id', authenticate, authorize('admin'), validate(mongoIdValidation), promotionController.updatePromotion);
router.delete('/:id', authenticate, authorize('admin'), validate(mongoIdValidation), promotionController.deletePromotion);

module.exports = router;
