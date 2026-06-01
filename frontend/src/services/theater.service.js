import api from '../api/axios'

const theaterService = {
  getTheaters: (params) => api.get('/theaters', { params }),
  getTheaterById: (id) => api.get(`/theaters/${id}`),
  createTheater: (data) => api.post('/theaters', data),
  updateTheater: (id, data) => api.put(`/theaters/${id}`, data),
  deleteTheater: (id) => api.delete(`/theaters/${id}`),
}

export default theaterService
