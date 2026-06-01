import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { CreditCard, QrCode, Wallet, CheckCircle2, ArrowLeft, Clock, Receipt, ShieldCheck, Printer } from 'lucide-react'
import bookingService from '../services/booking.service'
import { useBookingStore } from '../store/booking.store'
import { useAuthStore } from '../store/auth.store'
import toast from 'react-hot-toast'

export default function PaymentPage() {
  const { bookingId } = useParams()
  const navigate = useNavigate()
  const { resetBooking } = useBookingStore()
  const { isAuthenticated } = useAuthStore()
  const [booking, setBooking] = useState(null)
  const [loading, setLoading] = useState(true)
  const [paying, setPaying] = useState(false)
  const [selectedMethod, setSelectedMethod] = useState('vnpay')
  const [countdown, setCountdown] = useState(600)

  useEffect(() => {
    const fetchBooking = async () => {
      try {
        const res = await bookingService.getBookingById(bookingId)
        if (res.data?.data) {
          setBooking(res.data.data)
        }
      } catch {
        toast.error('Không tìm thấy đơn đặt vé')
      }
      setLoading(false)
    }
    fetchBooking()
  }, [bookingId])

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(timer)
          toast.error('Hết thời gian thanh toán')
          navigate('/')
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [navigate])

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60)
    const s = seconds % 60
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  }

  const handlePayment = async () => {
    if (!isAuthenticated) {
      toast.error('Vui lòng đăng nhập để thanh toán')
      navigate('/login')
      return
    }
    setPaying(true)
    try {
      await bookingService.confirmPayment({ bookingId, paymentMethod: selectedMethod })
      resetBooking()
      navigate(`/booking-success/${booking?.bookingCode || bookingId}`)
    } catch (error) {
      const status = error.response?.status
      if (status === 401) {
        toast.error('Phiên đăng nhập hết hạn, vui lòng đăng nhập lại')
        navigate('/login')
      } else {
        toast.error(error.response?.data?.message || 'Thanh toán thất bại')
      }
    }
    setPaying(false)
  }

  const getSeatTotalPrice = () => {
    if (!booking) return 0
    return (booking.seats || []).reduce((sum, s) => sum + (s.price || 0), 0)
  }

  const getComboTotalPrice = () => {
    if (!booking) return 0
    return (booking.combos || []).reduce((sum, c) => sum + (c.price || 0) * (c.quantity || 0), 0)
  }

  const getTicketTotal = () => getSeatTotalPrice() + getComboTotalPrice()

  const paymentMethods = [
    { id: 'vnpay', name: 'VNPay', icon: QrCode, desc: 'Quét mã QR VNPay', color: 'from-blue-500 to-blue-700' },
    { id: 'momo', name: 'MoMo', icon: QrCode, desc: 'Thanh toán qua MoMo', color: 'from-pink-500 to-pink-700' },
    { id: 'zalo', name: 'ZaloPay', icon: QrCode, desc: 'Thanh toán qua ZaloPay', color: 'from-blue-400 to-blue-600' },
    { id: 'banking', name: 'Chuyển khoản', icon: CreditCard, desc: 'Chuyển khoản ngân hàng', color: 'from-green-500 to-green-700' },
    { id: 'cash', name: 'Tiền mặt', icon: Wallet, desc: 'Thanh toán tại quầy', color: 'from-gray-500 to-gray-700' },
  ]

  const methodIcons = {
    vnpay: { bg: 'bg-blue-500', text: 'VNPay' },
    momo: { bg: 'bg-pink-500', text: 'MoMo' },
    zalo: { bg: 'bg-blue-400', text: 'ZaloPay' },
    banking: { bg: 'bg-green-500', text: 'ATM' },
    cash: { bg: 'bg-gray-500', text: 'CASH' },
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-12 h-12 border-4 border-cinema-red border-t-transparent rounded-full" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-cinema-darker pt-20 pb-12">
      <div className="container mx-auto px-4 py-6">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-white/60 hover:text-white mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Quay lại
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Left: Payment Methods */}
          <div className="lg:col-span-3 space-y-6">
            {/* Countdown Banner */}
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center justify-between bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-500/20 rounded-xl px-5 py-3"
            >
              <div className="flex items-center gap-2 text-amber-400">
                <Clock className="w-5 h-5" />
                <span className="text-sm font-medium">Thời gian thanh toán còn lại</span>
              </div>
              <span className="text-2xl font-bold font-mono text-amber-400">{formatTime(countdown)}</span>
            </motion.div>

            {/* Payment Methods */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-dark rounded-2xl p-6">
              <h2 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
                <CreditCard className="w-6 h-6 text-cinema-red" />
                Phương thức thanh toán
              </h2>
              <p className="text-white/40 text-sm mb-6">Chọn phương thức thanh toán phù hợp với bạn</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {paymentMethods.map((method) => {
                  const Icon = method.icon
                  const isSelected = selectedMethod === method.id
                  return (
                    <button
                      key={method.id}
                      onClick={() => setSelectedMethod(method.id)}
                      className={`relative p-4 rounded-xl border-2 transition-all text-left ${isSelected
                        ? 'border-cinema-red bg-cinema-red/10 shadow-lg shadow-cinema-red/20'
                        : 'border-white/10 hover:border-white/20 bg-white/5'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-br ${method.color} flex-shrink-0`}>
                          <Icon className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <p className="font-semibold text-white">{method.name}</p>
                          <p className="text-xs text-white/40">{method.desc}</p>
                        </div>
                      </div>
                      {isSelected && (
                        <div className="absolute top-2 right-2">
                          <CheckCircle2 className="w-5 h-5 text-cinema-red" />
                        </div>
                      )}
                    </button>
                  )
                })}
              </div>

              {/* QR Code Display */}
              {selectedMethod !== 'cash' && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="mt-6 p-5 bg-white rounded-2xl"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-bold ${methodIcons[selectedMethod]?.bg}`}>
                        {methodIcons[selectedMethod]?.text[0]}
                      </div>
                      <span className="font-semibold text-gray-800">
                        Quét mã {paymentMethods.find(m => m.id === selectedMethod)?.name} để thanh toán
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-col sm:flex-row items-center gap-6">
                    {/* Fake QR Code */}
                    <div className="flex-shrink-0 w-48 h-48 bg-white p-2 rounded-xl border-2 border-gray-200">
                      <div className="w-full h-full grid grid-cols-16 gap-0.5">
                        {Array.from({ length: 256 }).map((_, i) => (
                          <div
                            key={i}
                            className={`rounded-sm ${
                              Math.sin(i * 12.9898 + bookingId?.charCodeAt(0) * 0.1 || 0) > 0.1
                                ? 'bg-gray-800'
                                : 'bg-white'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <div className="flex-1 text-center sm:text-left">
                      <div className="bg-gray-50 rounded-xl p-4 text-sm space-y-2">
                        <div className="flex justify-between">
                          <span className="text-gray-500">Số tiền thanh toán:</span>
                          <span className="font-bold text-gray-800">{(booking?.totalPrice || 0).toLocaleString('vi-VN')}đ</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500">Nội dung:</span>
                          <span className="font-mono text-gray-800 text-xs">{booking?.bookingCode || bookingId}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500">Người nhận:</span>
                          <span className="text-gray-800">Trung Cinema</span>
                        </div>
                      </div>
                      <div className="mt-3 flex items-center gap-2 text-xs text-gray-400 justify-center sm:justify-start">
                        <ShieldCheck className="w-4 h-4" />
                        <span>Thanh toán được bảo mật bởi {paymentMethods.find(m => m.id === selectedMethod)?.name}</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Pay Button */}
              <button
                onClick={handlePayment}
                disabled={paying}
                className="btn-primary w-full mt-6 text-lg py-4 flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {paying ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Đang xử lý thanh toán...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-5 h-5" />
                    Xác nhận thanh toán {(booking?.totalPrice || 0).toLocaleString('vi-VN')}đ
                  </>
                )}
              </button>
            </motion.div>
          </div>

          {/* Right: Invoice Preview */}
          <div className="lg:col-span-2">
            <div className="glass-dark rounded-2xl p-6 sticky top-24">
              {/* Invoice Header */}
              <div className="flex items-center gap-2 mb-4 pb-4 border-b border-white/10">
                <Receipt className="w-5 h-5 text-cinema-red" />
                <h2 className="text-lg font-bold text-white">Hóa đơn thanh toán</h2>
              </div>

              {booking ? (
                <>
                  {/* Booking Code */}
                  <div className="bg-gradient-to-r from-cinema-red/10 to-red-600/10 rounded-xl p-4 mb-4 text-center border border-cinema-red/20">
                    <p className="text-white/40 text-xs mb-1">Mã đặt vé</p>
                    <p className="text-2xl font-bold text-cinema-red tracking-wider">{booking.bookingCode}</p>
                  </div>

                  {/* Movie Info */}
                  <div className="flex items-start gap-3 mb-4 pb-4 border-b border-white/5">
                    <img
                      src={booking.movie?.poster || 'https://placehold.co/60x90/111827/dc2626?text=Phim'}
                      alt={booking.movie?.title}
                      className="w-14 h-20 rounded-lg object-cover flex-shrink-0"
                      onError={(e) => { e.target.src = 'https://placehold.co/60x90/111827/dc2626?text=Phim' }}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-white text-sm leading-tight">{booking.movie?.title}</p>
                      <p className="text-xs text-white/50 mt-1">{booking.theater?.name}</p>
                      <p className="text-xs text-white/40">{booking.showtime?.roomName}</p>
                    </div>
                  </div>

                  {/* Booking Details */}
                  <div className="space-y-3 text-sm mb-4 pb-4 border-b border-white/5">
                    <div className="flex justify-between">
                      <span className="text-white/40">Ngày</span>
                      <span className="text-white font-medium">
                        {booking.showtime?.date
                          ? new Date(booking.showtime.date).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })
                          : '—'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-white/40">Suất chiếu</span>
                      <span className="text-white font-medium">{booking.showtime?.startTime || '—'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-white/40">Ghế</span>
                      <div className="flex flex-wrap gap-1 justify-end">
                        {booking.seats?.map((s, i) => (
                          <span key={i} className="px-1.5 py-0.5 bg-cinema-red/20 border border-cinema-red/30 rounded text-xs text-cinema-red font-bold">
                            {s.row}{s.seat}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Combos */}
                  {booking.combos?.length > 0 && (
                    <div className="mb-4 pb-4 border-b border-white/5">
                      <p className="text-xs text-white/40 mb-2">Combo bắp nước</p>
                      {booking.combos.map((c, i) => (
                        <div key={i} className="flex justify-between text-sm mb-1">
                          <span className="text-white/60">{c.name} ×{c.quantity}</span>
                          <span className="text-white/80">{(c.price * c.quantity).toLocaleString('vi-VN')}đ</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Price Breakdown */}
                  <div className="space-y-2 text-sm mb-4 pb-4 border-b border-white/5">
                    <div className="flex justify-between text-white/60">
                      <span>Tiền vé ({booking.seats?.length || 0} ghế)</span>
                      <span>{getSeatTotalPrice().toLocaleString('vi-VN')}đ</span>
                    </div>
                    {booking.seats?.length > 0 && (
                      <div className="pl-3 space-y-0.5">
                        {(() => {
                          const byType = {}
                          booking.seats.forEach(s => {
                            const type = s.type || 'standard'
                            if (!byType[type]) byType[type] = { count: 0, price: s.price || 0 }
                            byType[type].count++
                          })
                          return Object.entries(byType).map(([type, data]) => (
                            <div key={type} className="flex justify-between text-xs text-white/40">
                              <span>Ghế {type === 'vip' ? 'VIP' : type === 'couple' ? 'Đôi' : 'Thường'} ({data.count}×{data.price.toLocaleString('vi-VN')}đ)</span>
                              <span>{(data.count * data.price).toLocaleString('vi-VN')}đ</span>
                            </div>
                          ))
                        })()}
                      </div>
                    )}
                    {booking.combos?.length > 0 && (
                      <div className="flex justify-between text-white/60">
                        <span>Combo</span>
                        <span>{getComboTotalPrice().toLocaleString('vi-VN')}đ</span>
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
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-lg font-bold text-white">Tổng cộng</span>
                    <span className="text-2xl font-bold text-cinema-red">
                      {booking.totalPrice?.toLocaleString('vi-VN')}đ
                    </span>
                  </div>

                  {/* Payment Method */}
                  <div className="bg-white/5 rounded-xl p-3 flex items-center justify-between">
                    <span className="text-white/40 text-sm">Thanh toán qua</span>
                    <div className="flex items-center gap-2">
                      <div className={`w-6 h-6 rounded ${methodIcons[selectedMethod]?.bg} flex items-center justify-center text-white text-xs font-bold`}>
                        {methodIcons[selectedMethod]?.text[0]}
                      </div>
                      <span className="text-white font-medium text-sm">{paymentMethods.find(m => m.id === selectedMethod)?.name}</span>
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-center py-8 text-white/40">
                  <p>Đang tải thông tin...</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
