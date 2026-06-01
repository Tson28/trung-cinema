import { useEffect, useState, useRef } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { CheckCircle2, Download, Ticket, Home, Calendar, MapPin, Clock, Printer, Share2, Mail, Film } from 'lucide-react'
import bookingService from '../services/booking.service'
import toast from 'react-hot-toast'

export default function BookingSuccessPage() {
  const { code } = useParams()
  const [booking, setBooking] = useState(null)
  const [loading, setLoading] = useState(true)
  const ticketRef = useRef(null)

  useEffect(() => {
    const fetchBooking = async () => {
      try {
        const res = await bookingService.getBookingByCode(code)
        if (res.data?.data) {
          setBooking(res.data.data)
        }
      } catch {
        toast.error('Không tìm thấy thông tin đặt vé')
      }
      setLoading(false)
    }
    fetchBooking()
  }, [code])

  const handlePrint = () => {
    window.print()
  }

  const handleShare = async () => {
    const text = `🎬 Mình vừa đặt vé xem phim "${booking?.movie?.title}" tại Trung Cinema!\n` +
      `📅 ${booking?.showtime?.date ? new Date(booking.showtime.date).toLocaleDateString('vi-VN') : ''} lúc ${booking?.showtime?.startTime}\n` +
      `🏠 ${booking?.theater?.name}\n` +
      `🎫 Mã đặt vé: ${booking?.bookingCode}\n\n` +
      `Đặt vé ngay tại: https://trungcinema.vn`

    if (navigator.share) {
      try {
        await navigator.share({ title: 'Vé xem phim Trung Cinema', text })
      } catch {}
    } else {
      await navigator.clipboard.writeText(text)
      toast.success('Đã sao chép thông tin vé vào clipboard!')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-12 h-12 border-4 border-cinema-red border-t-transparent rounded-full" />
      </div>
    )
  }

  const isUpcoming = booking?.showtime?.date &&
    new Date(booking.showtime.date + 'T' + (booking.showtime.startTime || '00:00')) > new Date()

  return (
    <div className="min-h-screen bg-cinema-darker pt-16 pb-12 print:pt-4">
      <div className="container mx-auto px-4 max-w-2xl">
        {/* Success Banner */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center mb-6"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
            className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4"
          >
            <CheckCircle2 className="w-12 h-12 text-green-400" />
          </motion.div>
          <h1 className="text-3xl font-bold text-white mb-2">Đặt vé thành công!</h1>
          <p className="text-white/60">Cảm ơn bạn đã đặt vé tại Trung Cinema. Chúc bạn có trải nghiệm xem phim tuyệt vời!</p>
        </motion.div>

        {/* Ticket / Invoice */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-dark rounded-2xl overflow-hidden shadow-2xl print:shadow-none mb-6"
          id="ticket-print-area"
          ref={ticketRef}
        >
          {/* Invoice Header */}
          <div className="bg-gradient-to-r from-cinema-red to-red-600 p-6 text-center">
            <div className="flex items-center justify-center gap-2 mb-1">
              <Film className="w-6 h-6 text-white/80" />
              <span className="text-white font-bold text-lg">TRUNG CINEMA</span>
            </div>
            <p className="text-white/60 text-xs mb-3">HÓA ĐƠN THANH TOÁN VÉ XEM PHIM</p>
            <p className="text-3xl font-bold text-white tracking-widest">{booking?.bookingCode || code}</p>
            <div className={`mt-2 inline-flex px-3 py-1 rounded-full text-xs font-bold ${
              booking?.paymentStatus === 'paid'
                ? 'bg-green-500/30 text-green-200'
                : 'bg-yellow-500/30 text-yellow-200'
            }`}>
              {booking?.paymentStatus === 'paid' ? '✓ ĐÃ THANH TOÁN' : '⏳ CHỜ THANH TOÁN'}
            </div>
          </div>

          {/* Invoice Body */}
          <div className="p-6">
            {booking && (
              <>
                {/* Movie & Theater */}
                <div className="flex items-start gap-4 mb-6 pb-5 border-b border-dashed border-white/10">
                  <img
                    src={booking.movie?.poster || 'https://placehold.co/100x150/111827/dc2626?text=Phim'}
                    alt={booking.movie?.title}
                    className="w-20 h-28 rounded-xl object-cover flex-shrink-0 print:w-16 print:h-24"
                    onError={(e) => { e.target.src = 'https://placehold.co/100x150/111827/dc2626?text=Phim' }}
                  />
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-white mb-2 leading-tight print:text-lg">
                      {booking.movie?.title}
                    </h3>
                    <div className="space-y-1.5 text-sm">
                      <p className="flex items-start gap-2 text-white/60">
                        <MapPin className="w-4 h-4 text-cinema-red flex-shrink-0 mt-0.5" />
                        <span>{booking.theater?.name} — {booking.theater?.address}</span>
                      </p>
                      <p className="flex items-center gap-2 text-white/60">
                        <Calendar className="w-4 h-4 text-cinema-red flex-shrink-0" />
                        <span>
                          {booking.showtime?.date
                            ? new Date(booking.showtime.date).toLocaleDateString('vi-VN', {
                                weekday: 'long', day: '2-digit', month: 'long', year: 'numeric'
                              })
                            : ''}
                        </span>
                      </p>
                      <p className="flex items-center gap-2 text-white/60">
                        <Clock className="w-4 h-4 text-cinema-red flex-shrink-0" />
                        <span>{booking.showtime?.startTime} — {booking.showtime?.endTime}</span>
                      </p>
                    </div>
                  </div>
                </div>

                {/* Seat & Room Details */}
                <div className="grid grid-cols-2 gap-4 mb-5 pb-5 border-b border-dashed border-white/10">
                  <div className="bg-white/5 rounded-xl p-4 text-center">
                    <p className="text-white/40 text-xs mb-1 uppercase tracking-wider">Phòng chiếu</p>
                    <p className="text-white font-bold text-lg">{booking.showtime?.roomName || '—'}</p>
                  </div>
                  <div className="bg-white/5 rounded-xl p-4 text-center">
                    <p className="text-white/40 text-xs mb-1 uppercase tracking-wider">Ghế ngồi</p>
                    <div className="flex flex-wrap gap-1 justify-center">
                      {booking.seats?.map((s, i) => (
                        <span key={i} className="px-2 py-0.5 bg-cinema-red/20 border border-cinema-red/40 rounded text-sm text-cinema-red font-bold">
                          {s.row}{s.seat}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Combos */}
                {booking.combos?.length > 0 && (
                  <div className="mb-5 pb-5 border-b border-dashed border-white/10">
                    <p className="text-white/40 text-xs mb-2 uppercase tracking-wider">Combo bắp nước</p>
                    <div className="flex flex-wrap gap-2">
                      {booking.combos.map((c, i) => (
                        <span key={i} className="tag">{c.name} ×{c.quantity}</span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Price Breakdown */}
                <div className="space-y-2 text-sm mb-4">
                  <div className="flex justify-between">
                    <span className="text-white/50">Tiền vé ({booking.seats?.length} ghế)</span>
                    <span className="text-white">
                      {((booking.totalPrice || 0) - (booking.combos?.reduce((s, c) => s + c.price * c.quantity, 0) || 0)).toLocaleString('vi-VN')}đ
                    </span>
                  </div>
                  {booking.combos?.length > 0 && (
                    <div className="flex justify-between">
                      <span className="text-white/50">Combo</span>
                      <span className="text-white">
                        {booking.combos.reduce((s, c) => s + c.price * c.quantity, 0).toLocaleString('vi-VN')}đ
                      </span>
                    </div>
                  )}
                  {booking.discount > 0 && (
                    <div className="flex justify-between text-green-400">
                      <span>Giảm giá</span>
                      <span>-{booking.discount.toLocaleString('vi-VN')}đ</span>
                    </div>
                  )}
                </div>

                {/* Total */}
                <div className="flex items-center justify-between mb-5 pt-4 border-t border-white/20">
                  <span className="text-lg font-bold text-white">TỔNG CỘNG</span>
                  <span className="text-3xl font-bold text-cinema-red">
                    {booking.totalPrice?.toLocaleString('vi-VN')}đ
                  </span>
                </div>

                {/* Payment Info */}
                <div className="bg-white/5 rounded-xl p-3 grid grid-cols-2 gap-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-white/40">Phương thức</span>
                    <span className="text-white font-medium uppercase">{booking.paymentMethod || '—'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/40">Ngày đặt</span>
                    <span className="text-white">
                      {booking.createdAt
                        ? new Date(booking.createdAt).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })
                        : new Date().toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })}
                    </span>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Tear Line */}
          <div className="relative h-5 overflow-hidden">
            <div className="absolute inset-0 flex items-center px-4">
              <div className="w-full border-t border-dashed border-white/10" />
            </div>
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => (
              <div
                key={i}
                className="absolute top-0 w-6 h-6 bg-cinema-darker rounded-full print:bg-white"
                style={{ left: `${i * 8.33 - 12}px` }}
              />
            ))}
          </div>

          {/* Ticket Stub (removable part) */}
          <div className="p-6 text-center">
            <div className="grid grid-cols-2 gap-6 text-left mb-4">
              <div>
                <p className="text-white/40 text-xs mb-1">Mã đặt vé</p>
                <p className="text-lg font-bold text-cinema-red font-mono">{booking?.bookingCode}</p>
              </div>
              <div>
                <p className="text-white/40 text-xs mb-1">Tổng tiền</p>
                <p className="text-lg font-bold text-cinema-red">{booking?.totalPrice?.toLocaleString('vi-VN')}đ</p>
              </div>
            </div>
            {/* QR Code placeholder */}
            <div className="inline-block p-3 bg-white rounded-xl mb-3">
              <div className="w-24 h-24 grid grid-cols-16 gap-0.5">
                {Array.from({ length: 256 }).map((_, i) => (
                  <div
                    key={i}
                    className={`rounded-sm ${
                      Math.sin(i * 7.5 + (booking?.bookingCode?.charCodeAt(0) || 0) * 0.1) > 0.2
                        ? 'bg-gray-800'
                        : 'bg-white'
                    }`}
                  />
                ))}
              </div>
            </div>
            <p className="text-xs text-white/40 mb-1">
              {isUpcoming
                ? 'Vui lòng đến rạp trước giờ chiếu 15 phút'
                : 'Phim đã chiếu - Cảm ơn bạn đã xem phim'}
            </p>
            <p className="text-xs text-white/30">Quét mã để nhận vé tại quầy</p>
          </div>
        </motion.div>

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="flex flex-col sm:flex-row gap-3"
        >
          <button
            onClick={handlePrint}
            className="btn-secondary flex-1 flex items-center justify-center gap-2 print:hidden"
          >
            <Printer className="w-4 h-4" />
            In hóa đơn
          </button>
          <button
            onClick={handleShare}
            className="btn-secondary flex items-center justify-center gap-2"
          >
            <Share2 className="w-4 h-4" />
            Chia sẻ
          </button>
          <Link to="/" className="btn-primary flex-1 flex items-center justify-center gap-2">
            <Home className="w-4 h-4" />
            Về trang chủ
          </Link>
          <Link to="/booking-history" className="btn-primary flex-1 flex items-center justify-center gap-2">
            <Ticket className="w-4 h-4" />
            Lịch sử đặt vé
          </Link>
        </motion.div>

        {/* Notice */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="mt-6 p-4 bg-amber-500/10 border border-amber-500/20 rounded-xl"
        >
          <p className="text-amber-400 text-sm font-medium mb-1 flex items-center gap-2">
            <Ticket className="w-4 h-4" />
            Lưu ý khi nhận vé
          </p>
          <ul className="text-white/50 text-xs space-y-1 ml-6">
            <li>• Vui lòng đến rạp trước giờ chiếu <strong className="text-white">15 phút</strong></li>
            <li>• Mang theo <strong className="text-white">mã đặt vé</strong> hoặc email xác nhận</li>
            <li>• Xuất trình <strong className="text-white">CMND/CCCD</strong> khi nhận vé tại quầy</li>
            <li>• Không được mang thức ăn từ bên ngoài vào phòng chiếu</li>
          </ul>
        </motion.div>
      </div>

      {/* Print Styles */}
      <style>{`
        @media print {
          body { background: white !important; }
          .print\\:shadow-none { box-shadow: none !important; }
          .print\\:bg-white { background: white !important; }
          .print\\:pt-4 { padding-top: 1rem !important; }
          .print\\:hidden { display: none !important; }
          .print\\:w-16 { width: 4rem !important; }
          .print\\:h-24 { height: 6rem !important; }
          #ticket-print-area { border: 1px solid #ddd; }
        }
      `}</style>
    </div>
  )
}
