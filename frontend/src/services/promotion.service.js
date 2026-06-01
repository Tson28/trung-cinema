import api from '../api/axios'

const promotionService = {
  getPromotions: (params) => api.get('/promotions', { params }),
  getActivePromotions: () => api.get('/promotions/active'),
  getPromotionById: (id) => api.get(`/promotions/${id}`),
  createPromotion: (data) => api.post('/promotions', data),
  updatePromotion: (id, data) => api.put(`/promotions/${id}`, data),
  deletePromotion: (id) => api.delete(`/promotions/${id}`),
  validatePromotion: (code, orderValue) => api.post('/promotions/validate', { code, orderValue }),
}

export default promotionService
