import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Plus, Edit, Trash2, Search, Tag, Percent } from 'lucide-react'
import { adminService } from '../lib/services'
import { format } from 'date-fns'
import toast from 'react-hot-toast'

export default function PromotionsPage() {
  const [promos, setPromos] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [search, setSearch] = useState('')
  const [deleting, setDeleting] = useState(null)

  const fetchPromos = () => {
    setLoading(true)
    adminService.getPromotions({ page, limit: 15, search })
      .then(res => {
        const data = res.data?.data?.promotions || res.data?.data || []
        if (Array.isArray(data)) {
          setPromos(data)
          setTotalPages(res.data?.data?.totalPages || 1)
        }
      })
      .catch(() => toast.error('Không tải được danh sách khuyến mãi'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchPromos() }, [page, search])

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Xóa khuyến mãi "${title}"?`)) return
    setDeleting(id)
    try {
      await adminService.deletePromotion(id)
      toast.success('Đã xóa khuyến mãi')
      fetchPromos()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Xóa thất bại')
    } finally {
      setDeleting(null)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-white">Quản lý Khuyến mãi</h2>
          <p className="text-white/40 text-xs mt-0.5">{promos.length} khuyến mãi</p>
        </div>
        <Link to="/promotions/new" className="btn-primary flex items-center gap-2 text-sm">
          <Plus className="w-4 h-4" /> Thêm khuyến mãi
        </Link>
      </div>

      <div className="card p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1) }}
            placeholder="Tìm mã khuyến mãi..." className="input-field pl-9 text-sm" />
        </div>
      </div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className="table-header">Mã</th>
                <th className="table-header">Tên</th>
                <th className="table-header">Loại</th>
                <th className="table-header">Giảm</th>
                <th className="table-header">Đơn tối thiểu</th>
                <th className="table-header">Ngày</th>
                <th className="table-header">Trạng thái</th>
                <th className="table-header text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i} className="table-row">
                    {[...Array(8)].map((_, j) => <td key={j} className="table-cell"><div className="h-4 bg-white/5 rounded animate-pulse w-20" /></td>)}
                  </tr>
                ))
              ) : promos.length === 0 ? (
                <tr><td colSpan={8} className="table-cell text-center text-white/30 py-16">Không có khuyến mãi nào</td></tr>
              ) : promos.map(p => (
                <tr key={p._id} className="table-row">
                  <td className="table-cell">
                    <span className="font-mono text-xs bg-cinema-red/10 text-cinema-red px-2 py-1 rounded border border-cinema-red/20">{p.code}</span>
                  </td>
                  <td className="table-cell">
                    <p className="text-white font-medium text-sm">{p.title}</p>
                    <p className="text-white/30 text-xs">{p.description}</p>
                  </td>
                  <td className="table-cell">
                    <span className={`badge ${p.discountType === 'percent' ? 'badge-blue' : 'badge-green'}`}>
                      {p.discountType === 'percent' ? 'Phần trăm' : 'Cố định'}
                    </span>
                  </td>
                  <td className="table-cell">
                    <span className="text-green-400 font-medium text-sm">
                      {p.discountType === 'percent' ? `${p.discount}%` : `${p.discount.toLocaleString('vi-VN')}đ`}
                    </span>
                    {p.maxDiscount ? <span className="text-white/30 text-xs block">tối đa {p.maxDiscount.toLocaleString('vi-VN')}đ</span> : null}
                  </td>
                  <td className="table-cell text-white/50 text-xs">
                    {p.minOrderValue ? `${p.minOrderValue.toLocaleString('vi-VN')}đ` : '—'}
                  </td>
                  <td className="table-cell text-white/40 text-xs">
                    {p.startDate ? format(new Date(p.startDate), 'dd/MM/yyyy') : '—'} → {p.endDate ? format(new Date(p.endDate), 'dd/MM/yyyy') : '—'}
                  </td>
                  <td className="table-cell">
                    <span className={`badge ${p.isActive !== false ? 'badge-green' : 'badge-red'}`}>
                      {p.isActive !== false ? 'Hoạt động' : 'Tắt'}
                    </span>
                  </td>
                  <td className="table-cell text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Link to={`/promotions/${p._id}/edit`} className="p-1.5 rounded-lg text-white/40 hover:text-white hover:bg-white/10" title="Sửa">
                        <Edit className="w-4 h-4" />
                      </Link>
                      <button onClick={() => handleDelete(p._id, p.title)} disabled={deleting === p._id}
                        className="p-1.5 rounded-lg text-red-400/50 hover:text-red-400 hover:bg-red-500/10 disabled:opacity-30" title="Xóa">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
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
