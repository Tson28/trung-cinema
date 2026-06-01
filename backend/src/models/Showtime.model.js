const mongoose = require('mongoose');

const showtimeSchema = new mongoose.Schema({
  movie: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Movie',
    required: [true, 'Phim không được để trống'],
  },
  theater: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Theater',
    required: [true, 'Rạp không được để trống'],
  },
  room: {
    type: mongoose.Schema.Types.ObjectId,
    required: [true, 'Phòng chiếu không được để trống'],
  },
  roomName: {
    type: String,
    required: true,
  },
  date: {
    type: Date,
    required: [true, 'Ngày chiếu không được để trống'],
  },
  startTime: {
    type: String,
    required: [true, 'Giờ bắt đầu không được để trống'],
  },
  endTime: {
    type: String,
    required: [true, 'Giờ kết thúc không được để trống'],
  },
  price: {
    type: Number,
    required: [true, 'Giá vé không được để trống'],
    min: 0,
  },
  vipPrice: {
    type: Number,
    default: null,
  },
  couplePrice: {
    type: Number,
    default: null,
  },
  totalSeats: {
    type: Number,
    default: 50,
  },
  availableSeats: {
    type: Number,
    default: 50,
  },
  bookedSeats: [{
    row: String,
    seat: String,
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    bookedAt: {
      type: Date,
      default: Date.now,
    },
  }],
  lockedSeats: [{
    row: String,
    seat: String,
    lockedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    lockedAt: {
      type: Date,
      default: Date.now,
    },
    expiresAt: Date,
  }],
  isActive: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true,
});

showtimeSchema.index({ movie: 1, date: 1 });
showtimeSchema.index({ theater: 1, date: 1 });
showtimeSchema.index({ date: 1 });
showtimeSchema.index({ isActive: 1 });

const Showtime = mongoose.model('Showtime', showtimeSchema);

module.exports = Showtime;
