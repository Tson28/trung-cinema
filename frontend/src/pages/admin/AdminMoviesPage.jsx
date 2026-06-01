import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Plus, Edit2, Trash2, Search, Film } from 'lucide-react'
import movieService from '../../services/movie.service'
import toast from 'react-hot-toast'

export default function AdminMoviesPage() {
  const [movies, setMovies] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editingMovie, setEditingMovie] = useState(null)
  const [form, setForm] = useState({ title: '', description: '', duration: 0, genres: '', language: 'Phụ đề Việt', ageRating: '13', status: 'now_showing' })

  useEffect(() => {
    fetchMovies()
  }, [])

  const fetchMovies = async () => {
    try {
      const res = await movieService.getMovies({ limit: 100 })
      if (res.data?.data?.movies) setMovies(res.data.data.movies)
    } catch {}
    setLoading(false)
  }

  const handleDelete = async (id) => {
    if (!confirm('Xóa phim này?')) return
    try {
      await movieService.deleteMovie(id)
      toast.success('Xóa phim thành công')
      fetchMovies()
    } catch { toast.error('Xóa thất bại') }
  }

  const handleSave = async (e) => {
    e.preventDefault()
    const data = { ...form, genres: form.genres.split(',').map(g => g.trim()).filter(Boolean) }
    try {
      if (editingMovie) {
        await movieService.updateMovie(editingMovie._id, data)
        toast.success('Cập nhật thành công')
      } else {
        await movieService.createMovie(data)
        toast.success('Thêm phim thành công')
      }
      setShowModal(false)
      setEditingMovie(null)
      fetchMovies()
    } catch (error) { toast.error(error.response?.data?.message || 'Lỗi') }
  }

  const openEdit = (movie) => {
    setEditingMovie(movie)
    setForm({ ...movie, genres: movie.genres?.join(', ') || '' })
    setShowModal(true)
  }

  const filtered = movies.filter(m => m.title?.toLowerCase().includes(search.toLowerCase()))

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-white">Quản lý Phim</h2>
        <button onClick={() => { setEditingMovie(null); setForm({ title: '', description: '', duration: 0, genres: '', language: 'Phụ đề Việt', ageRating: '13', status: 'now_showing' }); setShowModal(true) }} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> Thêm phim
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary-400" />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Tìm phim..." className="input-field pl-10" />
      </div>

      <div className="glass rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-primary-800/50">
              <tr className="text-left text-white/40">
                <th className="px-4 py-3 font-medium">Poster</th>
                <th className="px-4 py-3 font-medium">Tên phim</th>
                <th className="px-4 py-3 font-medium">Thể loại</th>
                <th className="px-4 py-3 font-medium">Thời lượng</th>
                <th className="px-4 py-3 font-medium">Trạng thái</th>
                <th className="px-4 py-3 font-medium text-right">Hành động</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((movie, i) => (
                <tr key={movie._id} className="border-t border-white/5 hover:bg-white/5 transition-colors">
                  <td className="px-4 py-3">
                    <img src={movie.poster} alt={movie.title} className="w-10 h-14 rounded-lg object-cover" onError={(e) => { e.target.src = 'https://placehold.co/40x56/111827/dc2626?text=P' }} />
                  </td>
                  <td className="px-4 py-3 font-medium text-white">{movie.title}</td>
                  <td className="px-4 py-3 text-white/50">{movie.genres?.slice(0, 2).join(', ')}</td>
                  <td className="px-4 py-3 text-white/50">{movie.duration} phút</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded text-xs font-bold ${movie.status === 'now_showing' ? 'bg-red-500/10 text-red-400' : 'bg-accent-500/10 text-accent-400'}`}>
                      {movie.status === 'now_showing' ? 'Đang chiếu' : 'Sắp chiếu'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => openEdit(movie)} className="p-1.5 hover:bg-white/10 rounded text-white/40 hover:text-white transition-colors">
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDelete(movie._id)} className="p-1.5 hover:bg-red-500/10 rounded text-white/40 hover:text-red-400 transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60" onClick={() => setShowModal(false)}>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="glass-dark rounded-2xl p-6 w-full max-w-lg mx-4" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-xl font-bold text-white mb-4">{editingMovie ? 'Sửa phim' : 'Thêm phim mới'}</h3>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-sm text-white/60 mb-1">Tên phim</label>
                <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="input-field" required />
              </div>
              <div>
                <label className="block text-sm text-white/60 mb-1">Mô tả</label>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field h-20 resize-none" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-white/60 mb-1">Thời lượng (phút)</label>
                  <input type="number" value={form.duration} onChange={(e) => setForm({ ...form, duration: parseInt(e.target.value) })} className="input-field" required />
                </div>
                <div>
                  <label className="block text-sm text-white/60 mb-1">Ngôn ngữ</label>
                  <input value={form.language} onChange={(e) => setForm({ ...form, language: e.target.value })} className="input-field" />
                </div>
              </div>
              <div>
                <label className="block text-sm text-white/60 mb-1">Thể loại (phân cách bằng dấu phẩy)</label>
                <input value={form.genres} onChange={(e) => setForm({ ...form, genres: e.target.value })} placeholder="Hành Động, Khoa Học Viễn Tưởng" className="input-field" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-white/60 mb-1">Độ tuổi</label>
                  <select value={form.ageRating} onChange={(e) => setForm({ ...form, ageRating: e.target.value })} className="input-field">
                    <option value="P">P - Mọi lứa tuổi</option>
                    <option value="13">13+</option>
                    <option value="16">16+</option>
                    <option value="18">18+</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-white/60 mb-1">Trạng thái</label>
                  <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="input-field">
                    <option value="now_showing">Đang chiếu</option>
                    <option value="coming_soon">Sắp chiếu</option>
                    <option value="ended">Đã kết thúc</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1">Hủy</button>
                <button type="submit" className="btn-primary flex-1">Lưu</button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  )
}
