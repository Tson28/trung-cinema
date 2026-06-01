import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Plus, Edit, Trash2, Search, Film, Star, Clock, ChevronLeft, ChevronRight } from 'lucide-react'
import { adminService } from '../lib/services'
import toast from 'react-hot-toast'

const statusMap = {
  now_showing: { label: 'Đang chiếu', cls: 'badge-green' },
  coming_soon: { label: 'Sắp chiếu', cls: 'badge-yellow' },
  ended: { label: 'Đã kết thúc', cls: 'badge-gray' },
}
const ageMap = { P: 'P', K: 'K', '13': '13+', '16': '16+', '18': '18+', C: 'Cấm' }

export default function MoviesPage() {
  const [movies, setMovies] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [deleting, setDeleting] = useState(null)

  const fetchMovies = () => {
    setLoading(true)
    adminService.getMovies({ page, limit: 12, search, status: statusFilter || undefined })
      .then(res => {
        if (res.data?.data?.movies) {
          setMovies(res.data.data.movies)
          setTotalPages(res.data.data.totalPages || 1)
        } else if (Array.isArray(res.data?.data)) {
          setMovies(res.data.data)
          setTotalPages(1)
        }
      })
      .catch(() => toast.error('Không tải được danh sách phim'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchMovies() }, [page, statusFilter])

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Xóa phim "${title}"? Hành động này không thể hoàn tác.`)) return
    setDeleting(id)
    try {
      await adminService.deleteMovie(id)
      toast.success('Đã xóa phim')
      fetchMovies()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Xóa thất bại')
    } finally {
      setDeleting(null)
    }
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-white">Quản lý Phim</h2>
          <p className="text-white/40 text-xs mt-0.5">{movies.length} phim</p>
        </div>
        <Link to="/movies/new" className="btn-primary flex items-center gap-2 text-sm">
          <Plus className="w-4 h-4" /> Thêm phim mới
        </Link>
      </div>

      {/* Filters */}
      <div className="card p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
            <input
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1) }}
              placeholder="Tìm phim..."
              className="input-field pl-9 text-sm"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1) }}
            className="input-field sm:w-48 text-sm"
          >
            <option value="">Tất cả trạng thái</option>
            <option value="now_showing">Đang chiếu</option>
            <option value="coming_soon">Sắp chiếu</option>
            <option value="ended">Đã kết thúc</option>
          </select>
          <button onClick={fetchMovies} className="btn-secondary text-sm px-4">Lọc</button>
        </div>
      </div>

      {/* Table */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className="table-header">Phim</th>
                <th className="table-header">Thể loại</th>
                <th className="table-header">Thời lượng</th>
                <th className="table-header">Tuổi</th>
                <th className="table-header">Trạng thái</th>
                <th className="table-header">Đánh giá</th>
                <th className="table-header text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                [...Array(6)].map((_, i) => (
                  <tr key={i} className="table-row">
                    {[...Array(6)].map((_, j) => (
                      <td key={j} className="table-cell"><div className="h-4 bg-white/5 rounded animate-pulse w-24" /></td>
                    ))}
                  </tr>
                ))
              ) : movies.length === 0 ? (
                <tr><td colSpan={7} className="table-cell text-center text-white/30 py-16">Không có phim nào</td></tr>
              ) : (
                movies.map((movie) => (
                  <tr key={movie._id} className="table-row">
                    <td className="table-cell">
                      <div className="flex items-center gap-3">
                        <img
                          src={movie.poster || 'https://placehold.co/48x72/111827/dc2626?text=Phim'}
                          alt={movie.title}
                          className="w-10 h-14 rounded object-cover flex-shrink-0 bg-white/5"
                          onError={(e) => { e.target.src = 'https://placehold.co/48x72/111827/dc2626?text=Phim' }}
                        />
                        <div className="min-w-0">
                          <p className="text-white font-medium text-sm truncate">{movie.title}</p>
                          <p className="text-white/30 text-xs truncate">{movie.director || '—'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="table-cell">
                      <div className="flex flex-wrap gap-1">
                        {(movie.genres || []).slice(0, 2).map((g, i) => (
                          <span key={i} className="badge badge-gray text-[10px]">{g}</span>
                        ))}
                      </div>
                    </td>
                    <td className="table-cell text-white/50 text-xs">{movie.duration} phút</td>
                    <td className="table-cell">
                      <span className="badge badge-gray text-[10px]">{ageMap[movie.ageRating] || movie.ageRating}</span>
                    </td>
                    <td className="table-cell">
                      <span className={`badge ${statusMap[movie.status]?.cls || 'badge-gray'} text-[10px]`}>
                        {statusMap[movie.status]?.label || movie.status}
                      </span>
                    </td>
                    <td className="table-cell">
                      <div className="flex items-center gap-1">
                        <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
                        <span className="text-yellow-400 text-xs font-medium">{movie.rating?.toFixed(1) || '—'}</span>
                      </div>
                    </td>
                    <td className="table-cell text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Link
                          to={`/movies/${movie._id}/edit`}
                          className="p-1.5 rounded-lg text-white/40 hover:text-white hover:bg-white/10 transition-colors"
                          title="Sửa"
                        >
                          <Edit className="w-4 h-4" />
                        </Link>
                        <button
                          onClick={() => handleDelete(movie._id, movie.title)}
                          disabled={deleting === movie._id}
                          className="p-1.5 rounded-lg text-red-400/50 hover:text-red-400 hover:bg-red-500/10 transition-colors disabled:opacity-30"
                          title="Xóa"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-5 py-3 border-t border-white/5">
            <p className="text-white/30 text-xs">Trang {page} / {totalPages}</p>
            <div className="flex gap-1">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="p-1.5 rounded-lg text-white/40 hover:text-white hover:bg-white/10 disabled:opacity-30"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              {[...Array(Math.min(5, totalPages))].map((_, i) => {
                const p = i + 1
                return (
                  <button
                    key={i}
                    onClick={() => setPage(p)}
                    className={`w-8 h-8 rounded-lg text-xs font-medium transition-colors ${
                      page === p ? 'bg-cinema-red text-white' : 'text-white/40 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {p}
                  </button>
                )
              })}
              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="p-1.5 rounded-lg text-white/40 hover:text-white hover:bg-white/10 disabled:opacity-30"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  )
}
