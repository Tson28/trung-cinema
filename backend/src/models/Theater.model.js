const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema({
  roomName: {
    type: String,
    required: true,
    trim: true,
  },
  seatLayout: {
    type: String,
    enum: ['standard', 'vip', 'couple', 'imax', '4dx'],
    default: 'standard',
  },
  totalSeats: {
    type: Number,
    required: true,
    default: 50,
  },
  rows: {
    type: Number,
    default: 10,
  },
  seatsPerRow: {
    type: Number,
    default: 10,
  },
  amenities: [{
    type: String,
  }],
});

const theaterSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Tên rạp không được để trống'],
    trim: true,
  },
  city: {
    type: String,
    required: [true, 'Thành phố không được để trống'],
    trim: true,
  },
  address: {
    type: String,
    default: '',
  },
  phone: {
    type: String,
    default: '',
  },
  email: {
    type: String,
    default: '',
  },
  image: {
    type: String,
    default: '',
  },
  rooms: [roomSchema],
  isActive: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true,
});

theaterSchema.index({ city: 1 });
theaterSchema.index({ name: 'text' });
theaterSchema.index({ isActive: 1 });

const Theater = mongoose.model('Theater', theaterSchema);

module.exports = Theater;
