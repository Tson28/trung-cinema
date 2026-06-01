import { useState, useEffect } from 'react'
import { Search, Calendar, X } from 'lucide-react'
import adminService from '../../services/admin.service'
import toast from 'react-hot-toast'

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  useEffect(() => { fetchBookings() }, [page])

  const fetchBookings = async () => {
    setLoading(true)
    try {
      const res = await adminService.getAllBookings({ page, limit: 20 })
      if (res.data?.success) {
        setBookings(res.data.data.bookings)
        setTotalPages(res.data.data.pagination?.totalPages || 1)
      }
    } catch {}
    setLoading(false)
  }

  const updateStatus = async (id, status) => {
    try {
      const res = await adminService.updateBookingStatus(id, status)
      if (res.data?.success) {
        toast.success('Cập nhật thành công')
        fetchBookings()
      } else {
        toast.error(res.data?.message || 'Lỗi')
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Lỗi khi cập nhật')
    }
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-white">Quản lý Đặt vé</h2>

      <div className="glass rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-primary-800/50">
            <tr className="text-left text-white/40">
              <th className="px-4 py-3 font-medium">Mã</th>
              <th className="px-4 py-3 font-medium">Khách hàng</th>
              <th className="px-4 py-3 font-medium">Phim</th>
              <th className="px-4 py-3 font-medium">Suất chiếu</th>
              <th className="px-4 py-3 font-medium">Tổng tiền</th>
              <th className="px-4 py-3 font-medium">Thanh toán</th>
              <th className="px-4 py-3 font-medium">Trạng thái</th>
              <th className="px-4 py-3 font-medium text-right">Hành động</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((b, i) => (
              <tr key={b._id || i} className="border-t border-white/5 hover:bg-white/5">
                <td className="px-4 py-3 font-mono text-xs text-cinema-red">{b.bookingCode}</td>
                <td className="px-4 py-3 text-white/70">{b.user?.name}<br /><span className="text-xs text-white/40">{b.user?.email}</span></td>
                <td className="px-4 py-3 text-white/70 truncate max-w-[150px]">{b.movie?.title}</td>
                <td className="px-4 py-3 text-white/50 text-xs">
                  {b.showtime?.date ? new Date(b.showtime.date).toLocaleDateString('vi-VN') : ''}<br />{b.showtime?.startTime}
                </td>
                <td className="px-4 py-3 text-accent-400 font-medium">{(b.totalPrice || 0).toLocaleString('vi-VN')}đ</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-0.5 rounded text-xs font-bold ${b.paymentStatus === 'paid' ? 'bg-green-500/10 text-green-400' : 'bg-yellow-500/10 text-yellow-400'}`}>
                    {b.paymentStatus === 'paid' ? 'Đã TT' : 'Chờ TT'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-0.5 rounded text-xs font-bold ${
                    b.bookingStatus === 'confirmed' ? 'bg-blue-500/10 text-blue-400' :
                    b.bookingStatus === 'cancelled' ? 'bg-red-500/10 text-red-400' :
                    'bg-gray-500/10 text-gray-400'
                  }`}>
                    {b.bookingStatus === 'confirmed' ? 'Xác nhận' : b.bookingStatus === 'cancelled' ? 'Đã hủy' : 'Hoàn thành'}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  {b.bookingStatus !== 'cancelled' && (
                    <button onClick={() => updateStatus(b._id, { bookingStatus: 'cancelled' })} className="px-2 py-1 rounded text-xs border border-red-500/30 text-red-400 hover:bg-red-500/10">
                      Hủy
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {bookings.length === 0 && !loading && (
              <tr><td colSpan="8" className="py-12 text-center text-white/30">Chưa có đơn đặt vé nào</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="btn-secondary px-4 py-2 text-sm disabled:opacity-50">Trước</button>
          <span className="text-white/50 text-sm">{page} / {totalPages}</span>
          <button disabled={page >= totalPages} onClick={() => setPage(p => p + 1)} className="btn-secondary px-4 py-2 text-sm disabled:opacity-50">Sau</button>
        </div>
      )}
    </div>
  )
}
