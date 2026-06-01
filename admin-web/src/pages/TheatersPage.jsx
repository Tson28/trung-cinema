import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Plus, Edit, Trash2, Search, Building2, MapPin, Phone, ChevronLeft, ChevronRight } from 'lucide-react'
import { adminService } from '../lib/services'
import toast from 'react-hot-toast'

export default function TheatersPage() {
  const [theaters, setTheaters] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [search, setSearch] = useState('')
  const [deleting, setDeleting] = useState(null)

  const fetchTheaters = () => {
    setLoading(true)
    adminService.getTheaters({ page, limit: 10, search })
      .then(res => {
        if (res.data?.data?.theaters) {
          setTheaters(res.data.data.theaters)
          setTotalPages(res.data.data.totalPages || 1)
        } else if (Array.isArray(res.data?.data)) {
          setTheaters(res.data.data)
          setTotalPages(1)
        }
      })
      .catch(() => toast.error('Không tải được danh sách rạp'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchTheaters() }, [page])

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Xóa rạp "${name}"?`)) return
    setDeleting(id)
    try {
      await adminService.deleteTheater(id)
      toast.success('Đã xóa rạp')
      fetchTheaters()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Xóa thất bại')
    } finally {
      setDeleting(null)
    }
  }

  const getPageBtnClass = (p) => page === p ? 'bg-cinema-red text-white' : 'text-white/40 hover:text-white hover:bg-white/10'

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-white">Quản lý Rạp chiếu</h2>
          <p className="text-white/40 text-xs mt-0.5">{theaters.length} rạp</p>
        </div>
        <Link to="/theaters/new" className="btn-primary flex items-center gap-2 text-sm">
          <Plus className="w-4 h-4" /> Thêm rạp mới
        </Link>
      </div>

      <div className="card p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1) }} placeholder="Tìm rạp..." className="input-field pl-9 text-sm" />
        </div>
      </div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className="table-header">Rạp</th>
                <th className="table-header">Địa chỉ</th>
                <th className="table-header">Liên hệ</th>
                <th className="table-header">Phòng chiếu</th>
                <th className="table-header text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                [...Array(4)].map((_, i) => (
                  <tr key={i} className="table-row">
                    {[...Array(5)].map((_, j) => (
                      <td key={j} className="table-cell"><div className="h-4 bg-white/5 rounded animate-pulse w-24" /></td>
                    ))}
                  </tr>
                ))
              ) : theaters.length === 0 ? (
                <tr><td colSpan={5} className="table-cell text-center text-white/30 py-16">Không có rạp nào</td></tr>
              ) : theaters.map(t => (
                <tr key={t._id} className="table-row">
                  <td className="table-cell">
                    <div className="flex items-center gap-3">
                      <img src={t.image || 'https://placehold.co/64x40/111827/dc2626?text=R'} alt={t.name}
                        className="w-16 h-10 rounded-lg object-cover bg-white/5 flex-shrink-0"
                        onError={e => { e.target.src = 'https://placehold.co/64x40/111827/dc2626?text=R' }} />
                      <div>
                        <p className="text-white font-medium text-sm">{t.name}</p>
                        <p className="text-white/30 text-xs">{t.city}</p>
                      </div>
                    </div>
                  </td>
                  <td className="table-cell">
                    <div className="flex items-center gap-1.5 text-white/50 text-xs max-w-[200px]">
                      <MapPin className="w-3 h-3 flex-shrink-0" />
                      <span className="truncate">{t.address}</span>
                    </div>
                  </td>
                  <td className="table-cell">
                    <div className="flex items-center gap-1.5 text-white/50 text-xs">
                      <Phone className="w-3 h-3" />
                      <span>{t.phone || '—'}</span>
                    </div>
                  </td>
                  <td className="table-cell">
                    <span className="badge badge-blue">{t.rooms?.length || 0} phòng</span>
                  </td>
                  <td className="table-cell text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Link to={`/theaters/${t._id}/edit`} className="p-1.5 rounded-lg text-white/40 hover:text-white hover:bg-white/10" title="Sửa">
                        <Edit className="w-4 h-4" />
                      </Link>
                      <button onClick={() => handleDelete(t._id, t.name)} disabled={deleting === t._id}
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
            <div className="flex gap-1">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                className="p-1.5 rounded-lg text-white/40 hover:text-white hover:bg-white/10 disabled:opacity-30">
                <ChevronLeft className="w-4 h-4" />
              </button>
              {[...Array(Math.min(5, totalPages))].map((_, i) => (
                <button key={i} onClick={() => setPage(i + 1)} className={`w-8 h-8 rounded-lg text-xs font-medium ${getPageBtnClass(i + 1)}`}>
                  {i + 1}
                </button>
              ))}
              <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                className="p-1.5 rounded-lg text-white/40 hover:text-white hover:bg-white/10 disabled:opacity-30">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  )
}
