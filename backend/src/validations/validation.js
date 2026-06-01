const { body, param, query, validationResult } = require('express-validator');

const validate = (validations) => {
  return async (req, res, next) => {
    for (let validation of validations) {
      const result = await validation.run(req);
      if (result.errors.length) break;
    }

    const errors = validationResult(req);
    if (errors.isEmpty()) return next();

    return res.status(400).json({
      success: false,
      message: 'Dữ liệu không hợp lệ',
      errors: errors.array().map(e => ({
        field: e.path,
        message: e.msg,
      })),
    });
  };
};

const registerValidation = [
  body('name')
    .trim()
    .notEmpty().withMessage('Tên không được để trống')
    .isLength({ min: 2, max: 100 }).withMessage('Tên phải từ 2-100 ký tự'),
  body('email')
    .trim()
    .notEmpty().withMessage('Email không được để trống')
    .isEmail().withMessage('Email không hợp lệ')
    .normalizeEmail(),
  body('password')
    .notEmpty().withMessage('Mật khẩu không được để trống')
    .isLength({ min: 6 }).withMessage('Mật khẩu phải có ít nhất 6 ký tự'),
  body('phone')
    .optional()
    .trim()
    .matches(/^[0-9]{10,11}$/).withMessage('Số điện thoại không hợp lệ'),
];

const loginValidation = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email không được để trống')
    .isEmail().withMessage('Email không hợp lệ')
    .normalizeEmail(),
  body('password')
    .notEmpty().withMessage('Mật khẩu không được để trống'),
];

const movieValidation = [
  body('title')
    .trim()
    .notEmpty().withMessage('Tên phim không được để trống'),
  body('duration')
    .isInt({ min: 1 }).withMessage('Thời lượng phải lớn hơn 0'),
  body('genres')
    .isArray({ min: 1 }).withMessage('Phải chọn ít nhất 1 thể loại'),
  body('releaseDate')
    .optional()
    .isISO8601().withMessage('Ngày phát hành không hợp lệ'),
];

const showtimeValidation = [
  body('movie')
    .notEmpty().withMessage('Phim không được để trống')
    .isMongoId().withMessage('ID phim không hợp lệ'),
  body('theater')
    .notEmpty().withMessage('Rạp không được để trống')
    .isMongoId().withMessage('ID rạp không hợp lệ'),
  body('date')
    .notEmpty().withMessage('Ngày chiếu không được để trống')
    .isISO8601().withMessage('Ngày chiếu không hợp lệ'),
  body('startTime')
    .notEmpty().withMessage('Giờ bắt đầu không được để trống'),
  body('price')
    .isFloat({ min: 0 }).withMessage('Giá vé không hợp lệ'),
];

const bookingValidation = [
  body('showtimeId')
    .notEmpty().withMessage('Suất chiếu không được để trống')
    .isMongoId().withMessage('ID suất chiếu không hợp lệ'),
  body('seats')
    .isArray({ min: 1 }).withMessage('Phải chọn ít nhất 1 ghế'),
  body('seats.*.row')
    .notEmpty().withMessage('Hàng ghế không được để trống'),
  body('seats.*.seat')
    .notEmpty().withMessage('Số ghế không được để trống'),
];

const theaterValidation = [
  body('name')
    .trim()
    .notEmpty().withMessage('Tên rạp không được để trống'),
  body('city')
    .trim()
    .notEmpty().withMessage('Thành phố không được để trống'),
];

const mongoIdValidation = [
  param('id')
    .isMongoId().withMessage('ID không hợp lệ'),
];

module.exports = {
  validate,
  registerValidation,
  loginValidation,
  movieValidation,
  showtimeValidation,
  bookingValidation,
  theaterValidation,
  mongoIdValidation,
};
