import api from '../api/axios'

const movieService = {
  getMovies: (params) => api.get('/movies', { params }),
  getMovieById: (id) => api.get(`/movies/${id}`),
  getMovieBySlug: (slug) => api.get(`/movies/slug/${slug}`),
  createMovie: (data) => api.post('/movies', data),
  updateMovie: (id, data) => api.put(`/movies/${id}`, data),
  deleteMovie: (id) => api.delete(`/movies/${id}`),
  getFeatured: (params) => api.get('/movies/featured', { params }),
  getUpcoming: (params) => api.get('/movies/upcoming', { params }),
  getGenres: () => api.get('/movies/genres'),
}

export default movieService
