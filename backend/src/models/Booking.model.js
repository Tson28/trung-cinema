const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  showtime: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Showtime',
    required: true,
  },
  movie: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Movie',
    required: true,
  },
  theater: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Theater',
    required: true,
  },
  seats: [{
    row: String,
    seat: String,
    type: {
      type: String,
      enum: ['standard', 'vip', 'couple'],
      default: 'standard',
    },
    price: Number,
  }],
  combos: [{
    name: String,
    quantity: Number,
    price: Number,
  }],
  totalPrice: {
    type: Number,
    required: true,
  },
  bookingCode: {
    type: String,
    unique: true,
    required: true,
  },
  paymentMethod: {
    type: String,
    enum: ['vnpay', 'momo', 'zalo', 'zalopay', 'banking', 'cash'],
    default: 'cash',
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'cancelled', 'refunded'],
    default: 'pending',
  },
  bookingStatus: {
    type: String,
    enum: ['confirmed', 'cancelled', 'completed', 'pending'],
    default: 'confirmed',
  },
  customerName: String,
  customerEmail: String,
  customerPhone: String,
  qrCode: String,
  notes: String,
}, {
  timestamps: true,
});

bookingSchema.index({ user: 1 });
bookingSchema.index({ showtime: 1 });
bookingSchema.index({ paymentStatus: 1 });
bookingSchema.index({ createdAt: -1 });

bookingSchema.statics.generateBookingCode = function() {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `TC${timestamp}${random}`;
};

const Booking = mongoose.model('Booking', bookingSchema);

module.exports = Booking;
