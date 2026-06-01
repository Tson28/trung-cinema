const Movie = require('../models/Movie.model');

const getMovies = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 12,
      status,
      genre,
      search,
      sort = '-createdAt',
      language,
    } = req.query;

    const query = { isActive: true };

    if (status) {
      query.status = status;
    }
    if (genre) {
      query.genres = { $in: [genre] };
    }
    if (language) {
      query.language = language;
    }
    if (search) {
      query.$text = { $search: search };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const sortObj = {};
    if (sort.startsWith('-')) {
      sortObj[sort.slice(1)] = -1;
    } else {
      sortObj[sort] = 1;
    }

    const [movies, total] = await Promise.all([
      Movie.find(query)
        .sort(sortObj)
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      Movie.countDocuments(query),
    ]);

    res.json({
      success: true,
      data: {
        movies,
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

const getMovieById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const movie = await Movie.findById(id).lean();

    if (!movie) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy phim',
      });
    }

    res.json({
      success: true,
      data: movie,
    });
  } catch (error) {
    next(error);
  }
};

const getMovieBySlug = async (req, res, next) => {
  try {
    const { slug } = req.params
    // Guard against undefined/empty slug
    if (!slug || slug === 'undefined' || slug === 'null') {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy phim',
      })
    }
    const movie = await Movie.findOne({ slug, isActive: true }).lean()

    if (!movie) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy phim',
      })
    }

    res.json({
      success: true,
      data: movie,
    })
  } catch (error) {
    next(error)
  }
};

const createMovie = async (req, res, next) => {
  try {
    const movie = await Movie.create(req.body);
    res.status(201).json({
      success: true,
      message: 'Thêm phim thành công',
      data: movie,
    });
  } catch (error) {
    next(error);
  }
};

const updateMovie = async (req, res, next) => {
  try {
    const { id } = req.params;
    const movie = await Movie.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!movie) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy phim',
      });
    }

    res.json({
      success: true,
      message: 'Cập nhật phim thành công',
      data: movie,
    });
  } catch (error) {
    next(error);
  }
};

const deleteMovie = async (req, res, next) => {
  try {
    const { id } = req.params;
    const movie = await Movie.findByIdAndUpdate(
      id,
      { isActive: false },
      { new: true }
    );

    if (!movie) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy phim',
      });
    }

    res.json({
      success: true,
      message: 'Xóa phim thành công',
    });
  } catch (error) {
    next(error);
  }
};

const getFeaturedMovies = async (req, res, next) => {
  try {
    const { limit = 10 } = req.query;
    const movies = await Movie.find({ status: 'now_showing', isActive: true })
      .sort({ rating: -1, reviewCount: -1 })
      .limit(parseInt(limit))
      .lean();

    res.json({
      success: true,
      data: movies,
    });
  } catch (error) {
    next(error);
  }
};

const getUpcomingMovies = async (req, res, next) => {
  try {
    const { limit = 10 } = req.query;
    const movies = await Movie.find({ status: 'coming_soon', isActive: true })
      .sort({ releaseDate: 1 })
      .limit(parseInt(limit))
      .lean();

    res.json({
      success: true,
      data: movies,
    });
  } catch (error) {
    next(error);
  }
};

const getGenres = async (req, res, next) => {
  try {
    const genres = await Movie.distinct('genres', { isActive: true });
    res.json({
      success: true,
      data: genres,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMovies,
  getMovieById,
  getMovieBySlug,
  createMovie,
  updateMovie,
  deleteMovie,
  getFeaturedMovies,
  getUpcomingMovies,
  getGenres,
};
