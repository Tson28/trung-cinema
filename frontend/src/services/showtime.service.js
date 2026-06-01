import api from '../api/axios'

const showtimeService = {
  getShowtimes: (params) => api.get('/showtimes', { params }),
  getShowtimeById: (id) => api.get(`/showtimes/${id}`),
  getByMovie: (movieId, params) => api.get(`/showtimes/movie/${movieId}`, { params }),
  getByTheater: (theaterId, params) => api.get(`/showtimes/theater/${theaterId}`, { params }),
  getLockedSeats: (id) => api.get(`/showtimes/${id}/seats`),
  createShowtime: (data) => api.post('/showtimes', data),
  updateShowtime: (id, data) => api.put(`/showtimes/${id}`, data),
  deleteShowtime: (id) => api.delete(`/showtimes/${id}`),
  lockSeats: (id, seats) => api.post(`/showtimes/${id}/lock-seats`, { seats }),
  unlockSeats: (id, seats) => api.post(`/showtimes/${id}/unlock-seats`, { seats }),
}

export default showtimeService
