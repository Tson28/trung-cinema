import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  Users, Film, Ticket, DollarSign, TrendingUp, Calendar,
  ArrowUpRight, ArrowDownRight, Clock
} from 'lucide-react'
import { adminService } from '../lib/services'
import { format } from 'date-fns'
import { vi } from 'date-fns/locale'

const statCards = [
  { label: 'Người dùng', icon: Users, color: 'from-blue-500 to-blue-600', key: 'totalUsers' },
  { label: 'Phim', icon: Film, color: 'from-red-500 to-red-600', key: 'totalMovies' },
  { label: 'Đặt vé', icon: Ticket, color: 'from-purple-500 to-purple-600', key: 'totalBookings' },
  { label: 'Doanh thu', icon: DollarSign, color: 'from-green-500 to-green-600', key: 'totalRevenue', format: 'price' },
]

function StatCard({ icon: Icon, label, value, color, format: fmt, delay }) {
  const display = fmt === 'price' ? `${(value || 0).toLocaleString('vi-VN')}đ` : (value || 0).toLocaleString('vi-VN')
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="card p-5"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-white/40 text-xs font-medium uppercase tracking-wide">{label}</p>
          <p className="text-2xl font-bold text-white mt-1">{display}</p>
        </div>
        <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
      </div>
    </motion.div>
  )
}

function SimpleBarChart({ data }) {
  if (!data?.length) return null
  const max = Math.max(...data.map(d => d.value), 1)
  return (
    <div className="flex items-end gap-2 h-28">
      {data.map((d, i) => (
        <div key={i} className="flex-1 flex flex-col items-center gap-1">
          <span className="text-[10px] text-white/40">{d.value.toLocaleString('vi-VN')}</span>
          <div
            className="w-full bg-gradient-to-t from-cinema-red/60 to-cinema-red/20 rounded-t-sm min-h-[4px]"
            style={{ height: `${Math.max((d.value / max) * 80, 4)}px` }}
          />
          <span className="text-[10px] text-white/40">{d.label}</span>
        </div>
      ))}
    </div>
  )
}

const statusBadge = {
  confirmed: { label: 'Đã xác nhận', cls: 'badge-green' },
  pending: { label: 'Chờ thanh toán', cls: 'badge-yellow' },
  cancelled: { label: 'Đã hủy', cls: 'badge-red' },
  completed: { label: 'Hoàn thành', cls: 'badge-blue' },
}

export default function DashboardPage() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    adminService.getDashboard()
      .then(res => { if (res.data?.success) setStats(res.data.data) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const overview = stats?.overview || {}
  const today = stats?.today || {}
  const week = stats?.week || {}
  const month = stats?.month || {}

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="card p-5 animate-pulse">
              <div className="w-10 h-10 rounded-xl bg-white/5 mb-4" />
              <div className="h-3 bg-white/5 rounded w-20 mb-2" />
              <div className="h-7 bg-white/5 rounded w-16" />
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Users} label="Người dùng" value={overview.totalUsers} color="from-blue-500 to-blue-600" delay={0} />
        <StatCard icon={Film} label="Phim" value={overview.totalMovies} color="from-red-500 to-red-600" delay={0.05} />
        <StatCard icon={Ticket} label="Đặt vé" value={overview.totalBookings} color="from-purple-500 to-purple-600" delay={0.1} />
        <StatCard icon={DollarSign} label="Doanh thu" value={overview.totalRevenue} color="from-green-500 to-green-600" format="price" delay={0.15} />
      </div>

      {/* Revenue charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="card p-5">
          <h3 className="text-sm font-semibold text-white/70 mb-4 flex items-center gap-2">
            <TrendingUp className="w-4 h-4" /> Doanh thu theo ngày
          </h3>
          <SimpleBarChart data={stats?.revenueByDay || []} />
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="card p-5">
          <h3 className="text-sm font-semibold text-white/70 mb-4 flex items-center gap-2">
            <Ticket className="w-4 h-4" /> Trạng thái đặt vé
          </h3>
          {(stats?.bookingByStatus || []).length > 0 ? (
            <div className="space-y-3">
              {stats.bookingByStatus.map((s, i) => {
                const max = Math.max(...(stats.bookingByStatus || []).map(x => x.count), 1)
                const pct = Math.round((s.count / max) * 100)
                return (
                  <div key={i}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-white/60">{statusBadge[s.status]?.label || s.status}</span>
                      <span className="text-white font-medium">{s.count}</span>
                    </div>
                    <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                      <div className="h-full bg-cinema-red rounded-full transition-all" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <p className="text-white/30 text-sm text-center py-8">Chưa có dữ liệu</p>
          )}
        </motion.div>
      </div>

      {/* Summary row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Hôm nay', bookings: today.bookings, revenue: today.revenue },
          { label: 'Tuần này', bookings: week.bookings, revenue: week.revenue },
          { label: 'Tháng này', bookings: month.bookings, revenue: month.revenue },
        ].map((item, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 + i * 0.05 }}
            className="card p-4"
          >
            <div className="flex items-center gap-2 mb-2">
              <Clock className="w-4 h-4 text-cinema-red" />
              <span className="text-xs font-medium text-white/40 uppercase tracking-wide">{item.label}</span>
            </div>
            <div className="flex items-end gap-4">
              <div>
                <p className="text-xl font-bold text-white">{item.bookings || 0}</p>
                <p className="text-[10px] text-white/30">đặt vé</p>
              </div>
              <div>
                <p className="text-xl font-bold text-green-400">{(item.revenue || 0).toLocaleString('vi-VN')}đ</p>
                <p className="text-[10px] text-white/30">doanh thu</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Recent bookings */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }} className="card">
        <div className="px-5 py-4 border-b border-white/5">
          <h3 className="text-sm font-semibold text-white/70">Đặt vé gần đây</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className="table-header">Mã</th>
                <th className="table-header">Khách hàng</th>
                <th className="table-header">Phim</th>
                <th className="table-header">Suất chiếu</th>
                <th className="table-header">Tổng tiền</th>
                <th className="table-header">Trạng thái</th>
                <th className="table-header">Ngày</th>
              </tr>
            </thead>
            <tbody>
              {(stats?.recentBookings || []).slice(0, 8).map((b, i) => (
                <tr key={i} className="table-row">
                  <td className="table-cell font-mono text-xs text-cinema-red">{b.bookingCode}</td>
                  <td className="table-cell text-white">{b.customerName || b.user?.name || '—'}</td>
                  <td className="table-cell text-white/70 truncate max-w-[150px]">{b.movie?.title || '—'}</td>
                  <td className="table-cell text-white/50 text-xs">
                    {b.showtime ? `${format(new Date(b.showtime.date), 'dd/MM')} • ${b.showtime.startTime}` : '—'}
                  </td>
                  <td className="table-cell text-green-400 font-medium">{(b.totalPrice || 0).toLocaleString('vi-VN')}đ</td>
                  <td className="table-cell">
                    <span className={`badge ${statusBadge[b.paymentStatus]?.cls || 'badge-gray'}`}>
                      {statusBadge[b.paymentStatus]?.label || b.paymentStatus}
                    </span>
                  </td>
                  <td className="table-cell text-white/40 text-xs">
                    {b.createdAt ? format(new Date(b.createdAt), 'dd/MM/yyyy HH:mm', { locale: vi }) : '—'}
                  </td>
                </tr>
              ))}
              {!(stats?.recentBookings?.length) && (
                <tr>
                  <td colSpan={7} className="table-cell text-center text-white/30 py-8">Chưa có đơn đặt vé nào</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  )
}
