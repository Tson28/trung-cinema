import { useState, useEffect } from 'react'
import { Plus, Edit2, Trash2, Search, Calendar } from 'lucide-react'
import showtimeService from '../../services/showtime.service'
import movieService from '../../services/movie.service'
import theaterService from '../../services/theater.service'
import toast from 'react-hot-toast'

export default function AdminShowtimesPage() {
  const [showtimes, setShowtimes] = useState([])
  const [movies, setMovies] = useState([])
  const [theaters, setTheaters] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingShowtime, setEditingShowtime] = useState(null)
  const [form, setForm] = useState({
    movie: '',
    theater: '',
    roomName: '',
    date: '',
    startTime: '',
    price: 60000,
    vipPrice: 90000,
    couplePrice: 120000,
  })
  const [selectedTheater, setSelectedTheater] = useState(null)

  useEffect(() => { fetchData() }, [])

  const fetchData = async () => {
    try {
      const [stRes, movieRes, theaterRes] = await Promise.all([
        showtimeService.getShowtimes({ limit: 200 }),
        movieService.getMovies({ limit: 200 }),
        theaterService.getTheaters({ limit: 100 }),
      ])
      if (stRes.data?.data?.showtimes) setShowtimes(stRes.data.data.showtimes)
      if (movieRes.data?.data?.movies) setMovies(movieRes.data.data.movies)
      if (theaterRes.data?.data?.theaters) setTheaters(theaterRes.data.data.theaters)
    } catch {}
    setLoading(false)
  }

  const handleTheaterChange = (theaterId) => {
    setForm({ ...form, theater: theaterId, roomName: '' })
    const theater = theaters.find(t => t._id === theaterId)
    setSelectedTheater(theater || null)
  }

  const openEdit = (st) => {
    setEditingShowtime(st)
    const theaterId = typeof st.theater === 'object' ? st.theater?._id : st.theater
    const theater = theaters.find(t => t._id === theaterId)
    setSelectedTheater(theater || null)
    setForm({
      movie: typeof st.movie === 'object' ? st.movie?._id : st.movie,
      theater: theaterId || '',
      roomName: st.roomName || '',
      date: st.date ? new Date(st.date).toISOString().split('T')[0] : '',
      startTime: st.startTime || '',
      price: st.price || 60000,
      vipPrice: st.vipPrice || 90000,
      couplePrice: st.couplePrice || 120000,
    })
    setShowModal(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    try {
      if (editingShowtime) {
        await showtimeService.updateShowtime(editingShowtime._id, form)
        toast.success('Cập nhật thành công')
      } else {
        await showtimeService.createShowtime(form)
        toast.success('Tạo suất chiếu thành công')
      }
      setShowModal(false)
      setEditingShowtime(null)
      fetchData()
    } catch (error) { toast.error(error.response?.data?.message || 'Lỗi') }
  }

  const handleDelete = async (id) => {
    if (!confirm('Xóa suất chiếu này?')) return
    try {
      await showtimeService.deleteShowtime(id)
      toast.success('Xóa thành công')
      fetchData()
    } catch { toast.error('Xóa thất bại') }
  }

  const formatDate = (d) => d ? new Date(d).toLocaleDateString('vi-VN') : ''

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white">Quản lý Lịch chiếu</h2>
        <button
          onClick={() => {
            setEditingShowtime(null)
            setForm({ movie: '', theater: '', roomName: '', date: '', startTime: '', price: 60000, vipPrice: 90000, couplePrice: 120000 })
            setSelectedTheater(null)
            setShowModal(true)
          }}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Thêm suất chiếu
        </button>
      </div>

      <div className="glass rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-primary-800/50">
            <tr className="text-left text-white/40">
              <th className="px-4 py-3 font-medium">Phim</th>
              <th className="px-4 py-3 font-medium">Rạp</th>
              <th className="px-4 py-3 font-medium">Phòng</th>
              <th className="px-4 py-3 font-medium">Ngày</th>
              <th className="px-4 py-3 font-medium">Giờ</th>
              <th className="px-4 py-3 font-medium">Giá thường</th>
              <th className="px-4 py-3 font-medium text-right">Hành động</th>
            </tr>
          </thead>
          <tbody>
            {showtimes.map((st, i) => (
              <tr key={st._id || i} className="border-t border-white/5 hover:bg-white/5">
                <td className="px-4 py-3 text-white font-medium">{st.movie?.title || '—'}</td>
                <td className="px-4 py-3 text-white/70">{st.theater?.name || '—'}</td>
                <td className="px-4 py-3 text-white/70">{st.roomName || '—'}</td>
                <td className="px-4 py-3 text-white/70">{formatDate(st.date)}</td>
                <td className="px-4 py-3 text-white/70">{st.startTime}</td>
                <td className="px-4 py-3 text-accent-400">{(st.price || 0).toLocaleString('vi-VN')}đ</td>
                <td className="px-4 py-3 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button onClick={() => openEdit(st)} className="p-1.5 hover:bg-white/10 rounded text-white/40 hover:text-white transition-colors">
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleDelete(st._id)} className="p-1.5 hover:bg-red-500/10 rounded text-white/40 hover:text-red-400 transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {showtimes.length === 0 && !loading && (
              <tr><td colSpan="7" className="py-12 text-center text-white/30">Chưa có lịch chiếu nào</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60" onClick={() => setShowModal(false)}>
          <div className="glass-dark rounded-2xl p-6 w-full max-w-lg mx-4" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-xl font-bold text-white mb-4">{editingShowtime ? 'Sửa suất chiếu' : 'Thêm suất chiếu mới'}</h3>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-sm text-white/60 mb-1">Phim</label>
                <select value={form.movie} onChange={(e) => setForm({ ...form, movie: e.target.value })} className="input-field" required>
                  <option value="">Chọn phim</option>
                  {movies.map(m => <option key={m._id} value={m._id}>{m.title}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm text-white/60 mb-1">Rạp chiếu</label>
                <select value={form.theater} onChange={(e) => handleTheaterChange(e.target.value)} className="input-field" required>
                  <option value="">Chọn rạp</option>
                  {theaters.map(t => <option key={t._id} value={t._id}>{t.name} — {t.city}</option>)}
                </select>
              </div>
              {selectedTheater && (
                <div>
                  <label className="block text-sm text-white/60 mb-1">Phòng chiếu</label>
                  <select value={form.roomName} onChange={(e) => setForm({ ...form, roomName: e.target.value })} className="input-field" required>
                    <option value="">Chọn phòng</option>
                    {(selectedTheater.rooms || []).map((r, i) => (
                      <option key={i} value={r.roomName}>{r.roomName} ({r.totalSeats} ghế — {r.seatLayout})</option>
                    ))}
                  </select>
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-white/60 mb-1">Ngày chiếu</label>
                  <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="input-field" required />
                </div>
                <div>
                  <label className="block text-sm text-white/60 mb-1">Giờ bắt đầu</label>
                  <input type="time" value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} className="input-field" required />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm text-white/60 mb-1">Giá thường</label>
                  <input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: parseInt(e.target.value) })} className="input-field" required />
                </div>
                <div>
                  <label className="block text-sm text-white/60 mb-1">Giá VIP</label>
                  <input type="number" value={form.vipPrice} onChange={(e) => setForm({ ...form, vipPrice: parseInt(e.target.value) })} className="input-field" />
                </div>
                <div>
                  <label className="block text-sm text-white/60 mb-1">Giá đôi</label>
                  <input type="number" value={form.couplePrice} onChange={(e) => setForm({ ...form, couplePrice: parseInt(e.target.value) })} className="input-field" />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1">Hủy</button>
                <button type="submit" className="btn-primary flex-1">{editingShowtime ? 'Cập nhật' : 'Tạo mới'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
