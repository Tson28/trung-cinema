import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Calendar, MapPin, Clock, Ticket, X, ChevronRight } from 'lucide-react'
import bookingService from '../services/booking.service'
import { getBookingStatusColor, getPaymentStatusColor, formatPrice } from '../utils/helpers'
import toast from 'react-hot-toast'

export default function BookingHistoryPage() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)

  const fetchBookings = async (pageNum = 1) => {
    try {
      const res = await bookingService.getUserBookings({ page: pageNum, limit: 10 })
      if (res.data?.data?.bookings) {
        if (pageNum === 1) setBookings(res.data.data.bookings)
        else setBookings(prev => [...prev, ...res.data.data.bookings])
        setHasMore(res.data.data.bookings.length === 10)
      }
    } catch {
      // Mock data
    }
    setLoading(false)
  }

  useEffect(() => {
    fetchBookings(1)
  }, [])

  const handleCancel = async (bookingId) => {
    if (!confirm('Bạn có chắc muốn hủy đơn đặt vé này?')) return
    try {
      await bookingService.cancelBooking(bookingId)
      toast.success('Hủy đặt vé thành công')
      fetchBookings(1)
    } catch (error) {
      toast.error(error.response?.data?.message || 'Hủy đặt vé thất bại')
    }
  }

  return (
    <div className="min-h-screen pt-24 pb-12">
      <div className="container mx-auto px-4 max-w-4xl">
        <h1 className="text-3xl font-bold text-white mb-2">Lịch sử đặt vé</h1>
        <p className="text-white/50 mb-8">Xem và quản lý các đơn đặt vé của bạn</p>

        {loading ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="glass rounded-xl p-6 animate-pulse">
                <div className="flex gap-4">
                  <div className="w-16 h-24 skeleton rounded-lg" />
                  <div className="flex-1">
                    <div className="h-5 skeleton w-48 mb-2" />
                    <div className="h-3 skeleton w-32 mb-2" />
                    <div className="h-3 skeleton w-24" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : bookings.length > 0 ? (
          <div className="space-y-4">
            {bookings.map((booking, idx) => (
              <motion.div
                key={booking._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="glass rounded-xl overflow-hidden"
              >
                <div className="p-4 flex flex-col md:flex-row gap-4">
                  <Link to={`/booking-success/${booking.bookingCode}`} className="flex-shrink-0">
                    <img
                      src={booking.movie?.poster || 'https://placehold.co/80x120/111827/dc2626?text=Phim'}
                      alt={booking.movie?.title}
                      className="w-20 h-28 rounded-lg object-cover"
                      onError={(e) => { e.target.src = 'https://placehold.co/80x120/111827/dc2626?text=Phim' }}
                    />
                  </Link>
                  <div className="flex-1">
                    <div className="flex items-start justify-between">
                      <div>
                        <Link to={`/booking-success/${booking.bookingCode}`} className="font-semibold text-white hover:text-cinema-red transition-colors text-lg">
                          {booking.movie?.title}
                        </Link>
                        <p className="text-xs text-white/40 mt-0.5 font-mono">{booking.bookingCode}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${getBookingStatusColor(booking.bookingStatus)}`}>
                          {booking.bookingStatus === 'confirmed' ? 'Đã xác nhận' : booking.bookingStatus === 'cancelled' ? 'Đã hủy' : 'Hoàn thành'}
                        </span>
                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${getPaymentStatusColor(booking.paymentStatus)}`}>
                          {booking.paymentStatus === 'paid' ? 'Đã thanh toán' : booking.paymentStatus === 'pending' ? 'Chờ thanh toán' : 'Đã hoàn tiền'}
                        </span>
                      </div>
                    </div>

                    <div className="mt-3 grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
                      <div className="flex items-center gap-2 text-white/60">
                        <MapPin className="w-4 h-4 text-cinema-red" />
                        {booking.theater?.name}
                      </div>
                      <div className="flex items-center gap-2 text-white/60">
                        <Calendar className="w-4 h-4 text-cinema-red" />
                        {booking.showtime?.date ? new Date(booking.showtime.date).toLocaleDateString('vi-VN') : ''}
                      </div>
                      <div className="flex items-center gap-2 text-white/60">
                        <Clock className="w-4 h-4 text-cinema-red" />
                        {booking.showtime?.startTime}
                      </div>
                    </div>

                    <div className="mt-2 flex items-center gap-2 text-sm">
                      <Ticket className="w-4 h-4 text-accent-400" />
                      <span className="text-accent-400 font-semibold">
                        {booking.seats?.map(s => `${s.row}${s.seat}`).join(', ')}
                      </span>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <p className="text-cinema-red font-bold text-lg">
                        {booking.totalPrice?.toLocaleString('vi-VN')}đ
                      </p>
                      <div className="flex items-center gap-2">
                        {booking.bookingStatus === 'confirmed' && booking.paymentStatus === 'pending' && (
                          <button
                            onClick={() => handleCancel(booking._id)}
                            className="px-3 py-1.5 rounded-lg border border-red-500/30 text-red-400 text-xs hover:bg-red-500/10 transition-colors"
                          >
                            Hủy
                          </button>
                        )}
                        <Link
                          to={`/booking-success/${booking.bookingCode}`}
                          className="flex items-center gap-1 text-cinema-red text-sm hover:underline"
                        >
                          Chi tiết <ChevronRight className="w-3 h-3" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}

            {hasMore && (
              <div className="text-center mt-6">
                <button
                  onClick={() => { setPage(p => p + 1); fetchBookings(page + 1) }}
                  className="btn-secondary"
                >
                  Xem thêm
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🎫</div>
            <h3 className="text-xl font-semibold text-white mb-2">Chưa có đơn đặt vé nào</h3>
            <p className="text-white/50 mb-6">Bắt đầu đặt vé để xem phim yêu thích của bạn</p>
            <Link to="/movies" className="btn-primary">Khám phá phim</Link>
          </div>
        )}
      </div>
    </div>
  )
}
