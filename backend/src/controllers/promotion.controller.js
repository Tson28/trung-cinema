const Promotion = require('../models/Promotion.model');

const getPromotions = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, isActive } = req.query;
    const query = {};
    if (isActive !== undefined) query.isActive = isActive === 'true';

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const now = new Date();

    const [promotions, total] = await Promise.all([
      Promotion.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      Promotion.countDocuments(query),
    ]);

    res.json({
      success: true,
      data: {
        promotions,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / parseInt(limit)),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

const getActivePromotions = async (req, res, next) => {
  try {
    const now = new Date();
    const promotions = await Promotion.find({
      isActive: true,
      startDate: { $lte: now },
      endDate: { $gte: now },
    }).sort({ createdAt: -1 }).lean();

    res.json({ success: true, data: promotions });
  } catch (error) {
    next(error);
  }
};

const getPromotionById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const promotion = await Promotion.findById(id).lean();
    if (!promotion) return res.status(404).json({ success: false, message: 'Không tìm thấy khuyến mãi' });
    res.json({ success: true, data: promotion });
  } catch (error) {
    next(error);
  }
};

const createPromotion = async (req, res, next) => {
  try {
    const promotion = await Promotion.create(req.body);
    res.status(201).json({ success: true, message: 'Tạo khuyến mãi thành công', data: promotion });
  } catch (error) {
    next(error);
  }
};

const updatePromotion = async (req, res, next) => {
  try {
    const { id } = req.params;
    const promotion = await Promotion.findByIdAndUpdate(id, req.body, { new: true, runValidators: true });
    if (!promotion) return res.status(404).json({ success: false, message: 'Không tìm thấy khuyến mãi' });
    res.json({ success: true, message: 'Cập nhật thành công', data: promotion });
  } catch (error) {
    next(error);
  }
};

const deletePromotion = async (req, res, next) => {
  try {
    const { id } = req.params;
    await Promotion.findByIdAndDelete(id);
    res.json({ success: true, message: 'Xóa khuyến mãi thành công' });
  } catch (error) {
    next(error);
  }
};

const validatePromotion = async (req, res, next) => {
  try {
    const { code, orderValue } = req.body;
    const promotion = await Promotion.findOne({ code: code?.toUpperCase(), isActive: true });

    if (!promotion) {
      return res.status(404).json({ success: false, message: 'Mã khuyến mãi không hợp lệ' });
    }

    if (!promotion.isValid()) {
      return res.status(400).json({ success: false, message: 'Mã khuyến mãi đã hết hạn' });
    }

    const discount = promotion.calculateDiscount(orderValue || 0);

    res.json({
      success: true,
      data: {
        promotion,
        discount,
        finalPrice: Math.max(0, (orderValue || 0) - discount),
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPromotions,
  getActivePromotions,
  getPromotionById,
  createPromotion,
  updatePromotion,
  deletePromotion,
  validatePromotion,
};
