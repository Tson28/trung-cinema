import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Plus, Edit, Trash2, Search, Calendar, Film, Building2, ChevronLeft, ChevronRight } from 'lucide-react'
import { adminService } from '../lib/services'
import { format } from 'date-fns'
import toast from 'react-hot-toast'

export default function ShowtimesPage() {
  const [showtimes, setShowtimes] = useState([])
  const [movies, setMovies] = useState([])
  const [theaters, setTheaters] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [movieFilter, setMovieFilter] = useState('')
  const [theaterFilter, setTheaterFilter] = useState('')
  const [dateFilter, setDateFilter] = useState('')
  const [deleting, setDeleting] = useState(null)

  const fetchData = () => {
    setLoading(true)
    adminService.getShowtimes({ page, limit: 15, movieId: movieFilter || undefined, theaterId: theaterFilter || undefined, date: dateFilter || undefined })
      .then(res => {
        if (res.data?.data?.showtimes) {
          setShowtimes(res.data.data.showtimes)
          setTotalPages(res.data.data.totalPages || 1)
        } else if (Array.isArray(res.data?.data)) {
          setShowtimes(res.data.data)
          setTotalPages(1)
        }
      })
      .catch(() => toast.error('Không tải được lịch chiếu'))
      .finally(() => setLoading(false))
  }

  const fetchMeta = () => {
    adminService.getMovies({ limit: 200 }).then(r => {
      if (Array.isArray(r.data?.data)) setMovies(r.data.data)
      else if (r.data?.data?.movies) setMovies(r.data.data.movies)
    }).catch(() => {})
    adminService.getTheaters({ limit: 100 }).then(r => {
      if (Array.isArray(r.data?.data)) setTheaters(r.data.data)
      else if (r.data?.data?.theaters) setTheaters(r.data.data.theaters)
    }).catch(() => {})
  }

  useEffect(() => { fetchData() }, [page, movieFilter, theaterFilter, dateFilter])
  useEffect(() => { fetchMeta() }, [])

  const handleDelete = async (id) => {
    if (!window.confirm('Xóa suất chiếu này?')) return
    setDeleting(id)
    try {
      await adminService.deleteShowtime(id)
      toast.success('Đã xóa suất chiếu')
      fetchData()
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
          <h2 className="text-lg font-semibold text-white">Quản lý Lịch chiếu</h2>
          <p className="text-white/40 text-xs mt-0.5">{showtimes.length} suất chiếu</p>
        </div>
        <Link to="/showtimes/new" className="btn-primary flex items-center gap-2 text-sm">
          <Plus className="w-4 h-4" /> Thêm suất chiếu
        </Link>
      </div>

      <div className="card p-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <Film className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
            <select value={movieFilter} onChange={e => { setMovieFilter(e.target.value); setPage(1) }}
              className="input-field pl-9 text-sm">
              <option value="">Tất cả phim</option>
              {movies.map(m => <option key={m._id} value={m._id}>{m.title}</option>)}
            </select>
          </div>
          <div className="relative">
            <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
            <select value={theaterFilter} onChange={e => { setTheaterFilter(e.target.value); setPage(1) }}
              className="input-field pl-9 text-sm">
              <option value="">Tất cả rạp</option>
              {theaters.map(t => <option key={t._id} value={t._id}>{t.name}</option>)}
            </select>
          </div>
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
            <input type="date" value={dateFilter} onChange={e => { setDateFilter(e.target.value); setPage(1) }}
              className="input-field pl-9 text-sm" />
          </div>
        </div>
      </div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className="table-header">Phim</th>
                <th className="table-header">Rạp</th>
                <th className="table-header">Phòng</th>
                <th className="table-header">Ngày</th>
                <th className="table-header">Giờ</th>
                <th className="table-header">Giá vé</th>
                <th className="table-header text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                [...Array(6)].map((_, i) => (
                  <tr key={i} className="table-row">
                    {[...Array(7)].map((_, j) => (
                      <td key={j} className="table-cell"><div className="h-4 bg-white/5 rounded animate-pulse w-20" /></td>
                    ))}
                  </tr>
                ))
              ) : showtimes.length === 0 ? (
                <tr><td colSpan={7} className="table-cell text-center text-white/30 py-16">Không có lịch chiếu nào</td></tr>
              ) : showtimes.map(s => (
                <tr key={s._id} className="table-row">
                  <td className="table-cell">
                    <p className="text-white font-medium text-sm">{typeof s.movie === 'object' ? s.movie?.title : '—'}</p>
                  </td>
                  <td className="table-cell">
                    <p className="text-white/70 text-sm">{typeof s.theater === 'object' ? s.theater?.name : '—'}</p>
                  </td>
                  <td className="table-cell text-white/50 text-xs">{s.roomName}</td>
                  <td className="table-cell text-white/50 text-xs">
                    {s.date ? format(new Date(s.date), 'dd/MM/yyyy') : '—'}
                  </td>
                  <td className="table-cell">
                    <div className="flex items-center gap-1">
                      <span className="text-white font-medium text-sm">{s.startTime}</span>
                      <span className="text-white/30 text-xs">→ {s.endTime}</span>
                    </div>
                  </td>
                  <td className="table-cell">
                    <span className="text-green-400 text-sm font-medium">{(s.price || 0).toLocaleString('vi-VN')}đ</span>
                  </td>
                  <td className="table-cell text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Link to={`/showtimes/${s._id}/edit`} className="p-1.5 rounded-lg text-white/40 hover:text-white hover:bg-white/10" title="Sửa">
                        <Edit className="w-4 h-4" />
                      </Link>
                      <button onClick={() => handleDelete(s._id)} disabled={deleting === s._id}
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
              {[...Array(Math.min(5, totalPages))].map((_, i) => {
                const p = i + 1
                const cls = page === p ? 'bg-cinema-red text-white' : 'text-white/40 hover:text-white hover:bg-white/10'
                return (
                  <button key={i} onClick={() => setPage(p)} className={`w-8 h-8 rounded-lg text-xs font-medium ${cls}`}>
                    {p}
                  </button>
                )
              })}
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
