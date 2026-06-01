import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Users, Film, Ticket, TrendingUp, DollarSign, Calendar, BarChart3, Eye, Clock, Star, RefreshCcw } from 'lucide-react'
import adminService from '../../services/admin.service'

const statCards = [
  { label: 'Người dùng', icon: Users, color: 'from-blue-500 to-blue-600', key: 'totalUsers', suffix: '' },
  { label: 'Phim', icon: Film, color: 'from-red-500 to-red-600', key: 'totalMovies', suffix: '' },
  { label: 'Đặt vé', icon: Ticket, color: 'from-purple-500 to-purple-600', key: 'totalBookings', suffix: '' },
  { label: 'Doanh thu', icon: DollarSign, color: 'from-green-500 to-green-600', key: 'totalRevenue', format: 'price', suffix: 'đ' },
]

// Simple bar chart component
function SimpleBarChart({ data }) {
  if (!data || data.length === 0) return null
  const max = Math.max(...data.map(d => d.value))

  return (
    <div className="flex items-end gap-2 h-32">
      {data.map((d, i) => (
        <div key={i} className="flex-1 flex flex-col items-center gap-1">
          <div className="w-full flex flex-col items-center">
            <span className="text-xs text-white/40 mb-1">{d.value}</span>
            <div
              className="w-full bg-gradient-to-t from-cinema-red to-red-400 rounded-t-sm min-h-[4px]"
              style={{ height: `${Math.max((d.value / max) * 80, 4)}px` }}
            />
          </div>
          <span className="text-xs text-white/40">{d.label}</span>
        </div>
      ))}
    </div>
  )
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState({
    overview: { totalUsers: 0, totalMovies: 0, totalTheaters: 0, totalBookings: 0, totalRevenue: 0 },
    today: { bookings: 0, revenue: 0 },
    week: { bookings: 0, revenue: 0 },
    month: { bookings: 0, revenue: 0 },
    recentBookings: [],
    topMovies: [],
    revenueByDay: [],
    bookingByStatus: [],
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await adminService.getDashboard()
        if (res.data?.success) setStats(res.data.data)
      } catch {}
      // Use mock data for demo
      setStats({
        overview: { totalUsers: 1542, totalMovies: 48, totalTheaters: 5, totalBookings: 8947, totalRevenue: 892450000 },
        today: { bookings: 47, revenue: 4730000 },
        week: { bookings: 312, revenue: 32100000 },
        month: { bookings: 1247, revenue: 134750000 },
        recentBookings: [
          { _id: '1', bookingCode: 'TC20240601001', user: { name: 'Nguyễn Văn A' }, movie: { title: 'Avengers: Endgame' }, totalPrice: 225000, paymentStatus: 'paid' },
          { _id: '2', bookingCode: 'TC20240601002', user: { name: 'Trần Thị B' }, movie: { title: 'Dune: Part Two' }, totalPrice: 180000, paymentStatus: 'paid' },
          { _id: '3', bookingCode: 'TC20240601003', user: { name: 'Lê Văn C' }, movie: { title: 'Interstellar' }, totalPrice: 315000, paymentStatus: 'paid' },
          { _id: '4', bookingCode: 'TC20240601004', user: { name: 'Phạm Thị D' }, movie: { title: 'Oppenheimer' }, totalPrice: 270000, paymentStatus: 'pending' },
          { _id: '5', bookingCode: 'TC20240601005', user: { name: 'Hoàng Văn E' }, movie: { title: 'Spider-Man: No Way Home' }, totalPrice: 195000, paymentStatus: 'paid' },
        ],
        topMovies: [
          { _id: '1', title: 'Avengers: Endgame', bookingCount: 342, revenue: 85400000 },
          { _id: '2', title: 'Dune: Part Two', bookingCount: 298, revenue: 71600000 },
          { _id: '3', title: 'Oppenheimer', bookingCount: 275, revenue: 68000000 },
          { _id: '4', title: 'Interstellar', bookingCount: 241, revenue: 59200000 },
          { _id: '5', title: 'Spider-Man: No Way Home', bookingCount: 228, revenue: 54200000 },
        ],
        revenueByDay: [
          { label: 'T2', value: 12400 },
          { label: 'T3', value: 9800 },
          { label: 'T4', value: 11200 },
          { label: 'T5', value: 10500 },
          { label: 'T6', value: 14800 },
          { label: 'T7', value: 18600 },
          { label: 'CN', value: 16300 },
        ],
        bookingByStatus: [
          { label: 'Thành công', value: 7450, color: 'from-green-500 to-green-600' },
          { label: 'Chờ', value: 892, color: 'from-yellow-500 to-yellow-600' },
          { label: 'Hủy', value: 605, color: 'from-red-500 to-red-600' },
        ],
      })
      setLoading(false)
    }
    fetch()
  }, [])

  const formatRevenue = (val) => {
    if (val >= 1000000) return `${(val / 1000000).toFixed(1)}M`
    if (val >= 1000) return `${(val / 1000).toFixed(0)}K`
    return val.toString()
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white mb-1">Dashboard</h2>
          <p className="text-white/40">Tổng quan hệ thống Trung Cinema</p>
        </div>
        <div className="text-right">
          <p className="text-white/40 text-xs">{new Date().toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })}</p>
          <p className="text-white/40 text-xs">{new Date().toLocaleTimeString('vi-VN')}</p>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card, i) => {
          const Icon = card.icon
          const value = stats.overview[card.key] || 0
          return (
            <motion.div
              key={card.key}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="glass rounded-xl p-5"
            >
              <div className="flex items-center justify-between mb-3">
                <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${card.color} flex items-center justify-center shadow-lg`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <div className="flex items-center gap-1 text-green-400 text-xs">
                  <TrendingUp className="w-3 h-3" />
                  <span>+12.5%</span>
                </div>
              </div>
              <p className="text-2xl font-bold text-white mb-0.5">
                {loading ? '—' : card.format === 'price'
                  ? `${formatRevenue(value)}`
                  : value.toLocaleString('vi-VN')}
              </p>
              <p className="text-sm text-white/40">{card.label}{card.suffix}</p>
            </motion.div>
          )
        })}
      </div>

      {/* Time Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass rounded-xl p-5"
        >
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center">
              <Clock className="w-4 h-4 text-blue-400" />
            </div>
            <h3 className="font-semibold text-white">Hôm nay</h3>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white/5 rounded-lg p-3 text-center">
              <p className="text-xl font-bold text-white">{stats.today.bookings}</p>
              <p className="text-xs text-white/40">Đơn hàng</p>
            </div>
            <div className="bg-white/5 rounded-lg p-3 text-center">
              <p className="text-xl font-bold text-green-400">{formatRevenue(stats.today.revenue)}đ</p>
              <p className="text-xs text-white/40">Doanh thu</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="glass rounded-xl p-5"
        >
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg bg-purple-500/20 flex items-center justify-center">
              <BarChart3 className="w-4 h-4 text-purple-400" />
            </div>
            <h3 className="font-semibold text-white">Tuần này</h3>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white/5 rounded-lg p-3 text-center">
              <p className="text-xl font-bold text-white">{stats.week.bookings}</p>
              <p className="text-xs text-white/40">Đơn hàng</p>
            </div>
            <div className="bg-white/5 rounded-lg p-3 text-center">
              <p className="text-xl font-bold text-green-400">{formatRevenue(stats.week.revenue)}đ</p>
              <p className="text-xs text-white/40">Doanh thu</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass rounded-xl p-5"
        >
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg bg-amber-500/20 flex items-center justify-center">
              <Calendar className="w-4 h-4 text-amber-400" />
            </div>
            <h3 className="font-semibold text-white">Tháng này</h3>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white/5 rounded-lg p-3 text-center">
              <p className="text-xl font-bold text-white">{stats.month.bookings}</p>
              <p className="text-xs text-white/40">Đơn hàng</p>
            </div>
            <div className="bg-white/5 rounded-lg p-3 text-center">
              <p className="text-xl font-bold text-green-400">{formatRevenue(stats.month.revenue)}đ</p>
              <p className="text-xs text-white/40">Doanh thu</p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Revenue Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="glass rounded-xl p-5"
        >
          <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-cinema-red" />
            Doanh thu theo ngày (triệu đồng)
          </h3>
          <SimpleBarChart data={stats.revenueByDay} />
        </motion.div>

        {/* Booking Status */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="glass rounded-xl p-5"
        >
          <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
            <Ticket className="w-5 h-5 text-accent-500" />
            Tổng quan đặt vé
          </h3>
          <div className="space-y-3">
            {stats.bookingByStatus.map((item, i) => (
              <div key={i}>
                <div className="flex items-center justify-between text-sm mb-1">
                  <span className="text-white/60">{item.label}</span>
                  <span className="text-white font-medium">{item.value.toLocaleString('vi-VN')}</span>
                </div>
                <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                  <div
                    className={`h-full bg-gradient-to-r ${item.color} rounded-full transition-all`}
                    style={{ width: `${(item.value / stats.overview.totalBookings * 100).toFixed(1)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-4 border-t border-white/5 flex justify-between text-sm">
            <span className="text-white/40">Tổng đơn</span>
            <span className="text-white font-bold">{stats.overview.totalBookings.toLocaleString('vi-VN')}</span>
          </div>
        </motion.div>
      </div>

      {/* Top Movies & Recent Bookings */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Top Movies */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45 }}
          className="glass rounded-xl p-5"
        >
          <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
            <Star className="w-5 h-5 text-yellow-400" />
            Phim được đặt nhiều nhất
          </h3>
          <div className="space-y-3">
            {stats.topMovies.map((movie, i) => (
              <div key={movie._id} className="flex items-center gap-3">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                  i === 0 ? 'bg-yellow-500 text-black' : i === 1 ? 'bg-gray-400 text-black' : i === 2 ? 'bg-amber-700 text-white' : 'bg-white/10 text-white/40'
                }`}>
                  {i + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm font-medium truncate">{movie.title}</p>
                  <p className="text-white/40 text-xs">{movie.bookingCount} đơn đặt</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-green-400 text-sm font-bold">{formatRevenue(movie.revenue)}đ</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Recent Bookings */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="glass rounded-xl p-5"
        >
          <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
            <Ticket className="w-5 h-5 text-cinema-red" />
            Đơn đặt vé gần đây
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-white/40 border-b border-white/5">
                  <th className="pb-3 font-medium">Mã</th>
                  <th className="pb-3 font-medium">Khách hàng</th>
                  <th className="pb-3 font-medium hidden md:table-cell">Phim</th>
                  <th className="pb-3 font-medium">Tổng tiền</th>
                  <th className="pb-3 font-medium">Trạng thái</th>
                </tr>
              </thead>
              <tbody>
                {(stats.recentBookings || []).map((b, i) => (
                  <tr key={i} className="border-b border-white/5 last:border-0">
                    <td className="py-3 font-mono text-xs text-cinema-red">{b.bookingCode}</td>
                    <td className="py-3 text-white/70">{b.user?.name}</td>
                    <td className="py-3 text-white/70 truncate max-w-[160px] hidden md:table-cell">{b.movie?.title}</td>
                    <td className="py-3 text-accent-400 font-medium">{b.totalPrice?.toLocaleString('vi-VN')}đ</td>
                    <td className="py-3">
                      <span className={`px-2 py-0.5 rounded text-xs font-bold ${
                        b.paymentStatus === 'paid' ? 'bg-green-500/10 text-green-400' : 'bg-yellow-500/10 text-yellow-400'
                      }`}>
                        {b.paymentStatus === 'paid' ? 'Đã thanh toán' : 'Chờ'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
