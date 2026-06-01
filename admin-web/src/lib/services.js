import api from '../lib/api'

export const authService = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  logout: () => api.post('/auth/logout'),
  refreshToken: (token) => api.post('/auth/refresh', { refreshToken: token }),
  getMe: () => api.get('/auth/me'),
}

export const adminService = {
  // Dashboard
  getDashboard: () => api.get('/admin/dashboard'),

  // Movies
  getMovies: (params) => api.get('/movies', { params }),
  getMovieById: (id) => api.get(`/movies/${id}`),
  getMovieBySlug: (slug) => api.get(`/movies/slug/${slug}`),
  createMovie: (data) => api.post('/movies', data),
  updateMovie: (id, data) => api.put(`/movies/${id}`, data),
  deleteMovie: (id) => api.delete(`/movies/${id}`),

  // Theaters
  getTheaters: (params) => api.get('/theaters', { params }),
  getTheaterById: (id) => api.get(`/theaters/${id}`),
  createTheater: (data) => api.post('/theaters', data),
  updateTheater: (id, data) => api.put(`/theaters/${id}`, data),
  deleteTheater: (id) => api.delete(`/theaters/${id}`),

  // Showtimes
  getShowtimes: (params) => api.get('/showtimes', { params }),
  getShowtimeById: (id) => api.get(`/showtimes/${id}`),
  getShowtimesByMovie: (movieId, params) => api.get(`/showtimes/movie/${movieId}`, { params }),
  getShowtimesByTheater: (theaterId, params) => api.get(`/showtimes/theater/${theaterId}`, { params }),
  createShowtime: (data) => api.post('/showtimes', data),
  updateShowtime: (id, data) => api.put(`/showtimes/${id}`, data),
  deleteShowtime: (id) => api.delete(`/showtimes/${id}`),

  // Bookings
  getBookings: (params) => api.get('/bookings/my-bookings', { params }),
  getAllBookings: (params) => api.get('/admin/bookings', { params }),
  getBookingById: (id) => api.get(`/bookings/${id}`),
  updateBookingStatus: (id, data) => api.put(`/admin/bookings/${id}/status`, data),

  // Users
  getUsers: (params) => api.get('/admin/users', { params }),
  updateUser: (id, data) => api.put(`/admin/users/${id}`, data),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),

  // Promotions
  getPromotions: (params) => api.get('/promotions', { params }),
  getPromotionById: (id) => api.get(`/promotions/${id}`),
  createPromotion: (data) => api.post('/promotions', data),
  updatePromotion: (id, data) => api.put(`/promotions/${id}`, data),
  deletePromotion: (id) => api.delete(`/promotions/${id}`),
}
