const mongoose = require('mongoose');

const promotionSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Tiêu đề khuyến mãi không được để trống'],
    trim: true,
  },
  description: {
    type: String,
    default: '',
  },
  code: {
    type: String,
    unique: true,
    uppercase: true,
    trim: true,
  },
  discountType: {
    type: String,
    enum: ['percent', 'fixed'],
    default: 'percent',
  },
  discount: {
    type: Number,
    required: true,
    min: 0,
  },
  maxDiscount: {
    type: Number,
    default: null,
  },
  minOrderValue: {
    type: Number,
    default: 0,
  },
  startDate: {
    type: Date,
    required: true,
  },
  endDate: {
    type: Date,
    required: true,
  },
  image: {
    type: String,
    default: '',
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  usageLimit: {
    type: Number,
    default: null,
  },
  usedCount: {
    type: Number,
    default: 0,
  },
  applicableTo: {
    type: String,
    enum: ['all', 'movie', 'theater', 'showtime'],
    default: 'all',
  },
  applicableIds: [{
    type: mongoose.Schema.Types.ObjectId,
  }],
}, {
  timestamps: true,
});

promotionSchema.index({ isActive: 1, startDate: 1, endDate: 1 });

promotionSchema.methods.isValid = function() {
  const now = new Date();
  return this.isActive && now >= this.startDate && now <= this.endDate;
};

promotionSchema.methods.calculateDiscount = function(originalPrice) {
  if (!this.isValid() || originalPrice < this.minOrderValue) {
    return 0;
  }
  let discount = 0;
  if (this.discountType === 'percent') {
    discount = (originalPrice * this.discount) / 100;
    if (this.maxDiscount) {
      discount = Math.min(discount, this.maxDiscount);
    }
  } else {
    discount = this.discount;
  }
  return Math.min(discount, originalPrice);
};

const Promotion = mongoose.model('Promotion', promotionSchema);

module.exports = Promotion;
