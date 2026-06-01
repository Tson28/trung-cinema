const mongoose = require('mongoose');

const movieSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Tên phim không được để trống'],
    trim: true,
    maxlength: 200,
  },
  slug: {
    type: String,
    unique: true,
    lowercase: true,
    trim: true,
  },
  description: {
    type: String,
    default: '',
  },
  genres: [{
    type: String,
    trim: true,
  }],
  duration: {
    type: Number,
    required: [true, 'Thời lượng không được để trống'],
    min: 1,
  },
  trailer: {
    type: String,
    default: '',
  },
  poster: {
    type: String,
    default: '',
  },
  backdrop: {
    type: String,
    default: '',
  },
  cast: [{
    type: String,
    trim: true,
  }],
  director: {
    type: String,
    default: '',
  },
  language: {
    type: String,
    default: 'Phụ đề Việt',
  },
  ageRating: {
    type: String,
    enum: ['P', 'K', '13', '16', '18', 'C'],
    default: 'P',
  },
  releaseDate: {
    type: Date,
    default: Date.now,
  },
  status: {
    type: String,
    enum: ['now_showing', 'coming_soon', 'ended'],
    default: 'now_showing',
  },
  rating: {
    type: Number,
    default: 0,
    min: 0,
    max: 10,
  },
  reviewCount: {
    type: Number,
    default: 0,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true,
});

movieSchema.index({ title: 'text', description: 'text' }, { language_override: 'langOverride' });
movieSchema.index({ status: 1 });
movieSchema.index({ releaseDate: -1 });
movieSchema.index({ genres: 1 });

movieSchema.pre('save', function(next) {
  if (this.title && !this.slug) {
    this.slug = this.title.toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }
  next();
});

const Movie = mongoose.model('Movie', movieSchema);

module.exports = Movie;
