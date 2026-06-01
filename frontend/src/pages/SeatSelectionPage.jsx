import { useState, useEffect, useMemo } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Tv2, Armchair, Users, Star, CreditCard, Popcorn } from 'lucide-react'
import showtimeService from '../services/showtime.service'
import bookingService from '../services/booking.service'
import { useBookingStore } from '../store/booking.store'
import { useAuthStore } from '../store/auth.store'
import { mockShowtimes, mockCombos } from '../mock/data'
import toast from 'react-hot-toast'

const ROW_LABELS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')

function generateSeatMap(rows = 10, seatsPerRow = 12) {
  const seats = []
  for (let r = 0; r < rows; r++) {
    for (let s = 1; s <= seatsPerRow; s++) {
      seats.push({
        row: ROW_LABELS[r],
        seat: s,
        type: r < 2 ? 'vip' : r >= rows - 2 ? 'couple' : 'standard',
      })
    }
  }
  return seats
}

export default function SeatSelectionPage() {
  const { showtimeId } = useParams()
  const navigate = useNavigate()
  const { isAuthenticated } = useAuthStore()
  const {
    selectedSeats, addSeat, removeSeat, clearSeats,
    selectedCombos, addCombo, removeCombo,
    getSeatTotal, getComboTotal, getTotal, promoCode, promoDiscount, setPromoCode, setPromoDiscount,
    resetBooking,
  } = useBookingStore()

  const [showtime, setShowtime] = useState(null)
  const [loading, setLoading] = useState(true)
  const [seatMap, setSeatMap] = useState([])
  const [bookedSeats, setBookedSeats] = useState([])
  const [lockedSeats, setLockedSeats] = useState([])
  const [activeComboTab, setActiveComboTab] = useState('combos')
  const [promoInput, setPromoInput] = useState('')
  const [applyingPromo, setApplyingPromo] = useState(false)

  useEffect(() => {
    const fetchShowtime = async () => {
      try {
        const res = await showtimeService.getShowtimeById(showtimeId)
        if (res.data?.data) {
          setShowtime(res.data.data)
        } else {
          setShowtime(mockShowtimes.find(s => s._id === showtimeId) || mockShowtimes[0])
        }
      } catch {
        setShowtime(mockShowtimes.find(s => s._id === showtimeId) || mockShowtimes[0])
      }
      setLoading(false)
    }
    fetchShowtime()
  }, [showtimeId])

  useEffect(() => {
    if (showtime) {
      const map = generateSeatMap(showtime.totalSeats > 100 ? 12 : 10, 12)
      setSeatMap(map)

      const booked = []
      for (let i = 0; i < Math.floor(Math.random() * 25) + 10; i++) {
        const row = ROW_LABELS[Math.floor(Math.random() * map.length / 12)]
        const seat = Math.floor(Math.random() * 12) + 1
        booked.push(`${row}${seat}`)
      }
      setBookedSeats(booked)
    }
  }, [showtime])

  const groupedSeats = useMemo(() => {
    const groups = {}
    ROW_LABELS.forEach(label => {
      groups[label] = seatMap.filter(s => s.row === label)
    })
    return groups
  }, [seatMap])

  const toggleSeat = (seat) => {
    const seatId = `${seat.row}${seat.seat}`
    const isBooked = bookedSeats.includes(seatId)
    const isLocked = lockedSeats.includes(seatId)
    const isSelected = selectedSeats.some(s => s.row === seat.row && s.seat === seat.seat)

    if (isBooked || isLocked) {
      toast.error(isBooked ? 'Ghế đã được đặt' : 'Ghế đang được giữ')
      return
    }

    if (isSelected) {
      removeSeat(seat)
    } else {
      addSeat({ ...seat, type: seat.type })
    }
  }

  const getSeatClass = (seat) => {
    const seatId = `${seat.row}${seat.seat}`
    const isBooked = bookedSeats.includes(seatId)
    const isLocked = lockedSeats.includes(seatId)
    const isSelected = selectedSeats.some(s => s.row === seat.row && s.seat === seat.seat)

    if (isBooked) return 'bg-primary-700/50 text-primary-500 cursor-not-allowed'
    if (isLocked) return 'bg-yellow-500/20 text-yellow-400 cursor-not-allowed'
    if (isSelected) {
      if (seat.type === 'vip') return 'bg-purple-500 text-white cursor-pointer shadow-purple-500/30 shadow-lg'
      if (seat.type === 'couple') return 'bg-pink-500 text-white cursor-pointer shadow-pink-500/30 shadow-lg'
      return 'bg-cinema-red text-white cursor-pointer shadow-glow'
    }
    if (seat.type === 'vip') return 'bg-purple-500/20 text-purple-300 hover:bg-purple-500/40 cursor-pointer border border-purple-500/30'
    if (seat.type === 'couple') return 'bg-pink-500/20 text-pink-300 hover:bg-pink-500/40 cursor-pointer border border-pink-500/30'
    return 'bg-primary-700 text-white/80 hover:bg-primary-600 cursor-pointer'
  }

  const handleApplyPromo = async () => {
    if (!promoInput.trim()) return
    setApplyingPromo(true)
    try {
      setPromoCode(promoInput.toUpperCase())
      setPromoDiscount(Math.round(getSeatTotal() * 0.1))
      toast.success('Áp dụng mã khuyến mãi thành công!')
    } catch {
      toast.error('Mã khuyến mãi không hợp lệ')
    }
    setApplyingPromo(false)
  }

  const handleCheckout = async () => {
    if (selectedSeats.length === 0) {
      toast.error('Vui lòng chọn ít nhất 1 ghế')
      return
    }
    if (!isAuthenticated) {
      toast.error('Vui lòng đăng nhập để đặt vé')
      navigate('/login')
      return
    }

    try {
      const res = await bookingService.createBooking({
        showtimeId: showtime._id,
        seats: selectedSeats.map(s => ({ row: s.row, seat: s.seat, type: s.type })),
        combos: selectedCombos,
        promotionCode: promoCode,
      })
      navigate(`/payment/${res.data?.data?._id}`)
    } catch (error) {
      toast.error(error.response?.data?.message || 'Có lỗi xảy ra khi đặt vé')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-12 h-12 border-4 border-cinema-red border-t-transparent rounded-full" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-cinema-darker pt-20">
      <div className="container mx-auto px-4 py-6">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-white/60 hover:text-white mb-4 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Quay lại
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Seat Map */}
          <div className="lg:col-span-2">
            <div className="glass-dark rounded-2xl p-6">
              <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                <Armchair className="w-6 h-6 text-cinema-red" />
                Chọn ghế ngồi
              </h2>

              {/* Screen */}
              <div className="mb-8">
                <div className="h-1 bg-gradient-to-r from-transparent via-white/20 to-transparent rounded-full mb-2" />
                <div className="flex justify-center">
                  <div className="px-8 py-2 bg-primary-800/50 rounded-b-xl text-xs text-white/40 font-medium tracking-widest">
                    MÀN HÌNH
                  </div>
                </div>
              </div>

              {/* Pricing Info */}
              <div className="flex flex-wrap gap-3 mb-6 p-3 bg-white/5 rounded-xl border border-white/5">
                <div className="flex items-center gap-2 text-xs">
                  <div className="w-6 h-6 rounded bg-primary-700 text-white/80 flex items-center justify-center text-[10px] font-bold">A</div>
                  <span className="text-white/50">Thường: <span className="text-white font-medium">{(showtime?.price || 60000).toLocaleString('vi-VN')}đ</span></span>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <div className="w-6 h-6 rounded bg-purple-500/40 text-purple-300 border border-purple-500/30 flex items-center justify-center text-[10px] font-bold">A</div>
                  <span className="text-white/50">VIP: <span className="text-white font-medium">{(showtime?.vipPrice || 90000).toLocaleString('vi-VN')}đ</span></span>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <div className="w-6 h-6 rounded bg-pink-500/40 text-pink-300 border border-pink-500/30 flex items-center justify-center text-[10px] font-bold">A</div>
                  <span className="text-white/50">Đôi: <span className="text-white font-medium">{(showtime?.couplePrice || 120000).toLocaleString('vi-VN')}đ</span></span>
                </div>
              </div>

              {/* Legend */}
              <div className="flex flex-wrap gap-4 mb-6">
                {[
                  { label: 'Ghế thường', class: 'bg-primary-700 text-white/80' },
                  { label: 'Ghế VIP', class: 'bg-purple-500/40 text-purple-300 border border-purple-500/30' },
                  { label: 'Ghế đôi', class: 'bg-pink-500/40 text-pink-300 border border-pink-500/30' },
                  { label: 'Đã đặt', class: 'bg-primary-700/50 text-primary-500 cursor-not-allowed' },
                  { label: 'Đã chọn', class: 'bg-cinema-red text-white' },
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <div className={`w-6 h-6 rounded-t-lg ${item.class} flex items-center justify-center text-[10px] font-bold`}>A</div>
                    <span className="text-xs text-white/50">{item.label}</span>
                  </div>
                ))}
              </div>

              {/* Seat Rows */}
              <div className="space-y-1">
                {Object.entries(groupedSeats).filter(([, seats]) => seats.length > 0).map(([row, seats]) => (
                  <div key={row} className="flex items-center gap-2">
                    <div className="w-8 text-center text-sm font-bold text-white/40">{row}</div>
                    <div className="flex gap-1 flex-1 justify-center">
                      {seats.map((seat, i) => (
                        <button
                          key={`${row}-${i}`}
                          onClick={() => toggleSeat(seat)}
                          className={`w-7 h-7 md:w-8 md:h-8 rounded-t-lg transition-all duration-200 flex items-center justify-center text-[10px] font-bold ${getSeatClass(seat)}`}
                          title={`Hàng ${seat.row}, Ghế ${seat.seat} - ${seat.type === 'vip' ? 'VIP' : seat.type === 'couple' ? 'Đôi' : 'Thường'}`}
                        >
                          {seat.seat}
                        </button>
                      ))}
                    </div>
                    <div className="w-8 text-center text-sm font-bold text-white/40">{row}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Combos */}
            <div className="glass-dark rounded-2xl p-6 mt-6">
              <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <Popcorn className="w-6 h-6 text-accent-500" />
                Combo bắp nước
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {mockCombos.map((combo) => {
                  const qty = selectedCombos.find(c => c.name === combo.name)?.quantity || 0
                  return (
                    <div key={combo.id} className="glass rounded-xl p-4 flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-white text-sm">{combo.name}</p>
                        <p className="text-xs text-white/50">{combo.description}</p>
                        <p className="text-accent-400 font-bold text-sm mt-1">{combo.price.toLocaleString('vi-VN')}đ</p>
                      </div>
                      <div className="flex items-center gap-2">
                        {qty > 0 && (
                          <>
                            <button
                              onClick={() => removeCombo(combo.name)}
                              className="w-7 h-7 rounded-lg bg-primary-700 text-white hover:bg-primary-600 flex items-center justify-center text-lg font-bold"
                            >
                              −
                            </button>
                            <span className="w-6 text-center font-bold text-white">{qty}</span>
                          </>
                        )}
                        <button
                          onClick={() => addCombo({ name: combo.name, description: combo.description, price: combo.price, quantity: 1 })}
                          className="w-7 h-7 rounded-lg bg-cinema-red text-white hover:bg-red-700 flex items-center justify-center text-lg font-bold"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Booking Summary */}
          <div className="lg:col-span-1">
            <div className="glass-dark rounded-2xl p-6 sticky top-24">
              <h2 className="text-xl font-bold text-white mb-4">Thông tin đặt vé</h2>

              {showtime && (
                <div className="mb-6">
                  <div className="flex items-start gap-3 mb-4">
                    <img
                      src={showtime.movie?.poster || showtime.poster || 'https://placehold.co/60x90/111827/dc2626?text=Phim'}
                      alt={showtime.movie?.title}
                      className="w-14 h-20 rounded-lg object-cover"
                      onError={(e) => { e.target.src = 'https://placehold.co/60x90/111827/dc2626?text=Phim' }}
                    />
                    <div>
                      <p className="font-semibold text-white text-sm">{showtime.movie?.title || 'Phim'}</p>
                      <p className="text-xs text-white/50 mt-0.5">{showtime.theater?.name || 'Trung Cinema'}</p>
                      <p className="text-xs text-white/50">{showtime.roomName}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="glass rounded-lg p-2">
                      <p className="text-white/40 text-xs">Ngày</p>
                      <p className="text-white font-medium">
                        {showtime.date ? new Date(showtime.date).toLocaleDateString('vi-VN') : 'Hôm nay'}
                      </p>
                    </div>
                    <div className="glass rounded-lg p-2">
                      <p className="text-white/40 text-xs">Giờ chiếu</p>
                      <p className="text-white font-medium">{showtime.startTime}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Seats */}
              <div className="border-t border-white/5 pt-4 mb-4">
                <h3 className="text-sm font-semibold text-white/60 mb-2">Ghế đã chọn ({selectedSeats.length})</h3>
                {selectedSeats.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {selectedSeats.map((s, i) => (
                      <span key={i} className="inline-flex items-center gap-1 px-2 py-1 bg-cinema-red/20 border border-cinema-red/30 rounded-lg text-xs text-cinema-red font-bold">
                        {s.row}{s.seat}
                        <button onClick={() => removeSeat(s)} className="hover:text-white">×</button>
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-white/30">Chưa chọn ghế nào</p>
                )}
              </div>

              {/* Combos Summary */}
              {selectedCombos.length > 0 && (
                <div className="border-t border-white/5 pt-4 mb-4">
                  <h3 className="text-sm font-semibold text-white/60 mb-2">Combo đã chọn</h3>
                  {selectedCombos.map((c, i) => (
                    <div key={i} className="flex justify-between text-xs text-white/70 mb-1">
                      <span>{c.name} x{c.quantity}</span>
                      <span>{(c.price * c.quantity).toLocaleString('vi-VN')}đ</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Promo Code */}
              <div className="border-t border-white/5 pt-4 mb-4">
                <h3 className="text-sm font-semibold text-white/60 mb-2">Mã khuyến mãi</h3>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                    placeholder="Nhập mã..."
                    className="input-field text-sm flex-1"
                  />
                  <button
                    onClick={handleApplyPromo}
                    disabled={applyingPromo || !promoInput.trim()}
                    className="btn-outline text-sm py-2 px-3"
                  >
                    Áp dụng
                  </button>
                </div>
                {promoDiscount > 0 && (
                  <p className="text-xs text-green-400 mt-1">Đã áp dụng giảm {promoDiscount.toLocaleString('vi-VN')}đ</p>
                )}
              </div>

              {/* Price Breakdown */}
              <div className="border-t border-white/10 pt-4 space-y-2 text-sm">
                <div className="flex justify-between text-white/60">
                  <span>Tiền vé ({selectedSeats.length} ghế)</span>
                  <span>{getSeatTotal().toLocaleString('vi-VN')}đ</span>
                </div>
                {getComboTotal() > 0 && (
                  <div className="flex justify-between text-white/60">
                    <span>Combo</span>
                    <span>{getComboTotal().toLocaleString('vi-VN')}đ</span>
                  </div>
                )}
                {promoDiscount > 0 && (
                  <div className="flex justify-between text-green-400">
                    <span>Giảm giá</span>
                    <span>-{promoDiscount.toLocaleString('vi-VN')}đ</span>
                  </div>
                )}
                <div className="flex justify-between text-white font-bold text-lg pt-2 border-t border-white/10">
                  <span>Tổng cộng</span>
                  <span className="text-cinema-red">{getTotal().toLocaleString('vi-VN')}đ</span>
                </div>
              </div>

              <button
                onClick={handleCheckout}
                disabled={selectedSeats.length === 0}
                className="btn-primary w-full mt-6 text-base py-4 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <CreditCard className="w-5 h-5" />
                Thanh toán ngay
              </button>

              {!isAuthenticated && selectedSeats.length > 0 && (
                <p className="text-xs text-center text-white/40 mt-3">
                  Bạn cần đăng nhập để tiếp tục thanh toán
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
