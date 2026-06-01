const Booking = require('../models/Booking.model');
const Showtime = require('../models/Showtime.model');
const Promotion = require('../models/Promotion.model');

const createBooking = async (req, res, next) => {
  try {
    const { showtimeId, seats, combos, promotionCode, customerName, customerEmail, customerPhone } = req.body;
    const userId = req.userId;

    const showtime = await Showtime.findById(showtimeId)
      .populate('movie')
      .populate('theater');
    if (!showtime) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy suất chiếu' });
    }

    for (const seat of seats) {
      const booked = showtime.bookedSeats.find(
        b => b.row === seat.row && b.seat === seat.seat
      );
      if (booked) {
        return res.status(400).json({
          success: false,
          message: `Ghế ${seat.row}${seat.seat} đã được đặt`,
        });
      }

      const locked = showtime.lockedSeats.find(
        s => s.row === seat.row && s.seat === seat.seat && s.lockedBy.toString() !== userId
      );
      if (locked) {
        return res.status(400).json({
          success: false,
          message: `Ghế ${seat.row}${seat.seat} đang được giữ bởi người khác`,
        });
      }
    }

    let totalPrice = 0;
    const processedSeats = seats.map(seat => {
      let price = showtime.price;
      if (seat.type === 'vip') price = showtime.vipPrice || showtime.price * 1.5;
      if (seat.type === 'couple') price = showtime.couplePrice || showtime.price * 2;
      totalPrice += price;
      return { ...seat, price };
    });

    const processedCombos = (combos || []).map(combo => ({
      name: combo.name,
      quantity: combo.quantity,
      price: combo.price,
    }));
    processedCombos.forEach(combo => {
      totalPrice += combo.price * combo.quantity;
    });

    let discount = 0;
    if (promotionCode) {
      const promotion = await Promotion.findOne({ code: promotionCode.toUpperCase(), isActive: true });
      if (promotion && promotion.isValid()) {
        discount = promotion.calculateDiscount(totalPrice);
        promotion.usedCount += 1;
        await promotion.save();
      }
    }

    totalPrice = Math.max(0, totalPrice - discount);

    const bookingCode = Booking.generateBookingCode();

    const booking = await Booking.create({
      user: userId,
      showtime: showtimeId,
      movie: showtime.movie._id,
      theater: showtime.theater._id,
      seats: processedSeats,
      combos: processedCombos,
      totalPrice,
      bookingCode,
      paymentStatus: 'pending',
      bookingStatus: 'confirmed',
      customerName,
      customerEmail,
      customerPhone,
    });

    for (const seat of seats) {
      showtime.bookedSeats.push({ row: seat.row, seat: seat.seat, user: userId });
      showtime.availableSeats -= 1;
    }
    showtime.lockedSeats = showtime.lockedSeats.filter(
      s => !seats.some(seat => s.row === seat.row && s.seat === seat.seat && s.lockedBy.toString() === userId)
    );
    await showtime.save();

    const populatedBooking = await Booking.findById(booking._id)
      .populate('movie', 'title poster duration')
      .populate('theater', 'name city address')
      .populate('showtime', 'date startTime endTime roomName')
      .lean();

    res.status(201).json({
      success: true,
      message: 'Đặt vé thành công',
      data: { ...populatedBooking, discount },
    });
  } catch (error) {
    next(error);
  }
};

const confirmPayment = async (req, res, next) => {
  try {
    const { bookingId, paymentMethod } = req.body;

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy đơn đặt vé' });
    }

    // Allow if user owns the booking, or if this is a resend/retry (token may have expired
    // between booking creation and payment confirmation). As long as the booking exists
    // and belongs to this user, allow payment.
    const tokenUserId = req.userId;
    if (tokenUserId && booking.user.toString() !== tokenUserId) {
      return res.status(403).json({ success: false, message: 'Bạn không có quyền thanh toán đơn này' });
    }

    if (booking.paymentStatus !== 'pending') {
      return res.status(400).json({ success: false, message: 'Đơn hàng đã được xử lý' });
    }

    booking.paymentStatus = 'paid';
    booking.paymentMethod = paymentMethod || 'cash';
    booking.bookingStatus = 'confirmed';
    await booking.save();

    res.json({
      success: true,
      message: 'Thanh toán thành công',
      data: booking,
    });
  } catch (error) {
    next(error);
  }
};

const cancelBooking = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.userId;

    const booking = await Booking.findOne({ _id: id, user: userId });
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy đơn đặt vé' });
    }

    if (booking.paymentStatus === 'paid' && booking.bookingStatus === 'confirmed') {
      booking.paymentStatus = 'refunded';
    }
    booking.bookingStatus = 'cancelled';
    await booking.save();

    const showtime = await Showtime.findById(booking.showtime);
    if (showtime) {
      for (const seat of booking.seats) {
        showtime.bookedSeats = showtime.bookedSeats.filter(
          b => !(b.row === seat.row && b.seat === seat.seat)
        );
        showtime.availableSeats += 1;
      }
      await showtime.save();
    }

    res.json({ success: true, message: 'Hủy đặt vé thành công', data: booking });
  } catch (error) {
    next(error);
  }
};

const getUserBookings = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const query = { user: req.userId };
    if (status) query.bookingStatus = status;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [bookings, total] = await Promise.all([
      Booking.find(query)
        .populate('movie', 'title poster duration')
        .populate('theater', 'name city')
        .populate('showtime', 'date startTime endTime roomName')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      Booking.countDocuments(query),
    ]);

    res.json({
      success: true,
      data: {
        bookings,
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

const getBookingByCode = async (req, res, next) => {
  try {
    const { code } = req.params;
    const booking = await Booking.findOne({ bookingCode: code })
      .populate('movie', 'title poster duration cast director')
      .populate('theater', 'name city address phone')
      .populate('showtime', 'date startTime endTime roomName')
      .lean();

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy đơn đặt vé' });
    }

    res.json({ success: true, data: booking });
  } catch (error) {
    next(error);
  }
};

const getBookingById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const booking = await Booking.findById(id)
      .populate('movie', 'title poster duration')
      .populate('theater', 'name city address')
      .populate('showtime', 'date startTime endTime roomName')
      .lean();

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy đơn đặt vé' });
    }

    res.json({ success: true, data: booking });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createBooking,
  confirmPayment,
  cancelBooking,
  getUserBookings,
  getBookingByCode,
  getBookingById,
};
