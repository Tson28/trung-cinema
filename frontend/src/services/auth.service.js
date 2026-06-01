import api from '../api/axios'

const authService = {
  register: (data) => api.post('/auth/register', data),
  login: (email, password) => api.post('/auth/login', { email, password }),
  logout: () => api.post('/auth/logout'),
  refreshToken: (refreshToken) => api.post('/auth/refresh', { refreshToken }),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
  changePassword: (data) => api.put('/auth/change-password', data),
  becomeAdmin: () => api.post('/auth/become-admin'),
  getFavorites: () => api.get('/auth/favorites'),
  addFavorite: (movieId) => api.post(`/auth/favorites/${movieId}`),
  removeFavorite: (movieId) => api.delete(`/auth/favorites/${movieId}`),
}

export default authService
