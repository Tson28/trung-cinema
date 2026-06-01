import api from '../api/axios'

const bookingService = {
  createBooking: (data) => api.post('/bookings', data),
  confirmPayment: (data) => api.post('/bookings/confirm-payment', data),
  cancelBooking: (id) => api.put(`/bookings/${id}/cancel`),
  getUserBookings: (params) => api.get('/bookings/my-bookings', { params }),
  getBookingByCode: (code) => api.get(`/bookings/code/${code}`),
  getBookingById: (id) => api.get(`/bookings/${id}`),
}

export default bookingService
