import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Search, Ticket, XCircle, CheckCircle, Clock, AlertCircle } from 'lucide-react'
import { adminService } from '../lib/services'
import { format } from 'date-fns'
import toast from 'react-hot-toast'

const statusConfig = {
  confirmed: { label: 'Đã xác nhận', cls: 'badge-green', icon: CheckCircle },
  pending: { label: 'Chờ thanh toán', cls: 'badge-yellow', icon: Clock },
  cancelled: { label: 'Đã hủy', cls: 'badge-red', icon: XCircle },
  completed: { label: 'Hoàn thành', cls: 'badge-blue', icon: CheckCircle },
}

export default function BookingsPage() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [statusFilter, setStatusFilter] = useState('')
  const [search, setSearch] = useState('')
  const [updating, setUpdating] = useState(null)

  const fetchBookings = () => {
    setLoading(true)
    adminService.getAllBookings({ page, limit: 15, status: statusFilter || undefined, search })
      .then(res => {
        const data = res.data?.data?.bookings || res.data?.data || []
        if (Array.isArray(data)) {
          setBookings(data)
          const tp = res.data?.data?.totalPages || 1
          setTotalPages(tp)
        }
      })
      .catch(() => toast.error('Không tải được danh sách đặt vé'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchBookings() }, [page, statusFilter])

  const updateStatus = async (id, status) => {
    if (!window.confirm(`Cập nhật trạng thái thành "${statusConfig[status]?.label}"?`)) return
    setUpdating(id)
    try {
      await adminService.updateBookingStatus(id, { status })
      toast.success('Cập nhật trạng thái thành công')
      fetchBookings()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Cập nhật thất bại')
    } finally {
      setUpdating(null)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-white">Quản lý Đặt vé</h2>
          <p className="text-white/40 text-xs mt-0.5">{bookings.length} đơn</p>
        </div>
      </div>

      <div className="card p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
            <input value={search} onChange={e => { setSearch(e.target.value); setPage(1) }}
              placeholder="Tìm mã đặt vé, tên..." className="input-field pl-9 text-sm" />
          </div>
          <div className="relative">
            <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1) }}
              className="input-field text-sm">
              <option value="">Tất cả trạng thái</option>
              {Object.entries(statusConfig).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </select>
          </div>
        </div>
      </div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className="table-header">Mã đặt vé</th>
                <th className="table-header">Khách hàng</th>
                <th className="table-header">Phim</th>
                <th className="table-header">Suất chiếu</th>
                <th className="table-header">Ghế</th>
                <th className="table-header">Tổng tiền</th>
                <th className="table-header">Trạng thái</th>
                <th className="table-header">Ngày tạo</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                [...Array(6)].map((_, i) => (
                  <tr key={i} className="table-row">
                    {[...Array(8)].map((_, j) => <td key={j} className="table-cell"><div className="h-4 bg-white/5 rounded animate-pulse w-20" /></td>)}
                  </tr>
                ))
              ) : bookings.length === 0 ? (
                <tr><td colSpan={8} className="table-cell text-center text-white/30 py-16">Không có đơn đặt vé nào</td></tr>
              ) : bookings.map(b => (
                <tr key={b._id} className="table-row">
                  <td className="table-cell">
                    <span className="font-mono text-xs text-cinema-red font-medium">{b.bookingCode}</span>
                  </td>
                  <td className="table-cell">
                    <div>
                      <p className="text-white text-sm">{b.customerName || b.user?.name || '—'}</p>
                      <p className="text-white/30 text-xs">{b.customerEmail || b.user?.email || ''}</p>
                    </div>
                  </td>
                  <td className="table-cell text-white/70 text-xs max-w-[120px] truncate">{b.movie?.title || '—'}</td>
                  <td className="table-cell text-white/50 text-xs">
                    {b.showtime ? `${format(new Date(b.showtime.date), 'dd/MM')} • ${b.showtime.startTime}` : '—'}
                  </td>
                  <td className="table-cell">
                    <div className="flex flex-wrap gap-0.5">
                      {(b.seats || []).map((s, i) => (
                        <span key={i} className="px-1 py-0.5 bg-cinema-red/10 border border-cinema-red/20 rounded text-[10px] text-cinema-red font-medium">
                          {s.row}{s.seat}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="table-cell">
                    <span className="text-green-400 font-medium text-sm">{(b.totalPrice || 0).toLocaleString('vi-VN')}đ</span>
                  </td>
                  <td className="table-cell">
                    <select
                      value={b.paymentStatus}
                      onChange={e => updateStatus(b._id, e.target.value)}
                      disabled={updating === b._id}
                      className={`input-field text-xs py-1 px-2 w-auto ${statusConfig[b.paymentStatus]?.cls || ''}`}
                    >
                      {Object.entries(statusConfig).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                    </select>
                  </td>
                  <td className="table-cell text-white/40 text-xs">
                    {b.createdAt ? format(new Date(b.createdAt), 'dd/MM/yyyy HH:mm') : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between px-5 py-3 border-t border-white/5">
            <p className="text-white/30 text-xs">Trang {page} / {totalPages}</p>
            <div className="flex gap-2">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                className="px-3 py-1 rounded-lg text-xs text-white/40 hover:text-white hover:bg-white/10 disabled:opacity-30">Trước</button>
              <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                className="px-3 py-1 rounded-lg text-xs text-white/40 hover:text-white hover:bg-white/10 disabled:opacity-30">Sau</button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  )
}
