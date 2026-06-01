import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Save } from 'lucide-react'
import { adminService } from '../lib/services'
import toast from 'react-hot-toast'

const TIME_SLOTS = ['09:00', '10:00', '10:30', '11:30', '12:00', '13:00', '13:30', '14:30', '15:00', '16:00', '16:30', '17:30', '18:00', '19:00', '19:30', '20:30', '21:00', '21:30', '22:00', '22:30']

export default function ShowtimeFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = Boolean(id)

  const [movies, setMovies] = useState([])
  const [theaters, setTheaters] = useState([])
  const [rooms, setRooms] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [errors, setErrors] = useState({})

  const [form, setForm] = useState({
    movie: '', theater: '', room: '', date: '', startTime: '14:00',
    price: 60000, vipPrice: 90000, couplePrice: 120000,
  })

  useEffect(() => {
    const fetchMeta = async () => {
      try {
        const [mRes, tRes] = await Promise.all([
          adminService.getMovies({ limit: 200 }),
          adminService.getTheaters({ limit: 100 }),
        ])
        const movieList = mRes.data?.data?.movies || mRes.data?.data || []
        const theaterList = tRes.data?.data?.theaters || tRes.data?.data || []
        setMovies(movieList)
        setTheaters(theaterList)
      } catch {}
    }
    fetchMeta()
  }, [])

  useEffect(() => {
    if (!form.theater) { setRooms([]); return }
    const t = theaters.find(th => th._id === form.theater)
    setRooms(t?.rooms || [])
  }, [form.theater, theaters])

  useEffect(() => {
    if (isEdit) {
      setLoading(true)
      adminService.getShowtimeById(id)
        .then(res => {
          const s = res.data?.data
          if (s) {
            setForm({
              movie: typeof s.movie === 'object' ? s.movie?._id : s.movie,
              theater: typeof s.theater === 'object' ? s.theater?._id : s.theater,
              room: typeof s.room === 'object' ? s.room?._id : s.room,
              date: s.date ? new Date(s.date).toISOString().split('T')[0] : '',
              startTime: s.startTime || '14:00',
              price: s.price || 60000,
              vipPrice: s.vipPrice || 90000,
              couplePrice: s.couplePrice || 120000,
            })
          }
        })
        .catch(() => toast.error('Không tải được suất chiếu'))
        .finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [id, isEdit])

  const set = (field, value) => {
    setForm(f => ({ ...f, [field]: value }))
    setErrors(e => ({ ...e, [field]: '' }))
  }

  const validate = () => {
    const errs = {}
    if (!form.movie) errs.movie = 'Chọn phim'
    if (!form.theater) errs.theater = 'Chọn rạp'
    if (!form.room) errs.room = 'Chọn phòng chiếu'
    if (!form.date) errs.date = 'Chọn ngày chiếu'
    if (!form.startTime) errs.startTime = 'Chọn giờ chiếu'
    if (!form.price || form.price < 0) errs.price = 'Nhập giá vé'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setSaving(true)
    try {
      const selectedRoom = rooms.find(r => r._id === form.room)
      const payload = {
        movie: form.movie,
        theater: form.theater,
        room: form.room,
        roomName: selectedRoom?.roomName || '',
        date: new Date(form.date),
        startTime: form.startTime,
        endTime: calculateEndTime(form.startTime, movies.find(m => m._id === form.movie)?.duration || 120),
        price: Number(form.price),
        vipPrice: Number(form.vipPrice),
        couplePrice: Number(form.couplePrice),
        totalSeats: selectedRoom ? selectedRoom.rows * selectedRoom.seatsPerRow : 100,
        availableSeats: selectedRoom ? selectedRoom.rows * selectedRoom.seatsPerRow : 100,
      }
      if (isEdit) {
        await adminService.updateShowtime(id, payload)
        toast.success('Cập nhật suất chiếu thành công')
      } else {
        await adminService.createShowtime(payload)
        toast.success('Thêm suất chiếu thành công')
      }
      navigate('/showtimes')
    } catch (error) {
      toast.error(error.response?.data?.message || 'Lưu thất bại')
    } finally {
      setSaving(false)
    }
  }

  const calculateEndTime = (start, duration) => {
    const [h, m] = start.split(':').map(Number)
    const total = h * 60 + m + (duration || 120)
    return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`
  }

  if (loading) return (
    <div className="space-y-4">
      {[...Array(3)].map((_, i) => <div key={i} className="card p-6 animate-pulse"><div className="h-10 bg-white/5 rounded" /></div>)}
    </div>
  )

  return (
    <div className="max-w-2xl">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate('/showtimes')} className="p-2 rounded-lg text-white/40 hover:text-white hover:bg-white/10">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h2 className="text-lg font-semibold text-white">{isEdit ? 'Sửa suất chiếu' : 'Thêm suất chiếu'}</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="card p-5 space-y-4">
          <h3 className="text-sm font-semibold text-white/60">Thông tin suất chiếu</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-white/50 mb-1">Phim *</label>
              <select value={form.movie} onChange={e => set('movie', e.target.value)}
                className={`input-field text-sm ${errors.movie ? 'border-red-500' : ''}`}>
                <option value="">Chọn phim</option>
                {movies.map(m => <option key={m._id} value={m._id}>{m.title}</option>)}
              </select>
              {errors.movie && <p className="text-red-400 text-xs mt-1">{errors.movie}</p>}
            </div>
            <div>
              <label className="block text-xs font-medium text-white/50 mb-1">Rạp *</label>
              <select value={form.theater} onChange={e => set('theater', e.target.value)}
                className={`input-field text-sm ${errors.theater ? 'border-red-500' : ''}`}>
                <option value="">Chọn rạp</option>
                {theaters.map(t => <option key={t._id} value={t._id}>{t.name}</option>)}
              </select>
              {errors.theater && <p className="text-red-400 text-xs mt-1">{errors.theater}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-white/50 mb-1">Phòng chiếu *</label>
              <select value={form.room} onChange={e => set('room', e.target.value)}
                className={`input-field text-sm ${errors.room ? 'border-red-500' : ''}`} disabled={!form.theater}>
                <option value="">Chọn phòng</option>
                {rooms.map(r => <option key={r._id} value={r._id}>{r.roomName}</option>)}
              </select>
              {errors.room && <p className="text-red-400 text-xs mt-1">{errors.room}</p>}
            </div>
            <div>
              <label className="block text-xs font-medium text-white/50 mb-1">Ngày chiếu *</label>
              <input type="date" value={form.date} onChange={e => set('date', e.target.value)}
                className={`input-field text-sm ${errors.date ? 'border-red-500' : ''}`} />
              {errors.date && <p className="text-red-400 text-xs mt-1">{errors.date}</p>}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-white/50 mb-1">Giờ bắt đầu *</label>
            <select value={form.startTime} onChange={e => set('startTime', e.target.value)}
              className="input-field text-sm">
              {TIME_SLOTS.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
        </div>

        <div className="card p-5 space-y-4">
          <h3 className="text-sm font-semibold text-white/60">Giá vé</h3>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-white/50 mb-1">Giá thường (đ) *</label>
              <input type="number" value={form.price} onChange={e => set('price', Number(e.target.value))}
                className={`input-field text-sm ${errors.price ? 'border-red-500' : ''}`} placeholder="60000" />
            </div>
            <div>
              <label className="block text-xs font-medium text-white/50 mb-1">Giá VIP (đ)</label>
              <input type="number" value={form.vipPrice} onChange={e => set('vipPrice', Number(e.target.value))}
                className="input-field text-sm" placeholder="90000" />
            </div>
            <div>
              <label className="block text-xs font-medium text-white/50 mb-1">Giá đôi (đ)</label>
              <input type="number" value={form.couplePrice} onChange={e => set('couplePrice', Number(e.target.value))}
                className="input-field text-sm" placeholder="120000" />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3">
          <button type="button" onClick={() => navigate('/showtimes')} className="btn-secondary text-sm">Hủy</button>
          <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2 text-sm">
            {saving ? (
              <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Đang lưu...</>
            ) : (
              <><Save className="w-4 h-4" /> {isEdit ? 'Lưu thay đổi' : 'Thêm suất chiếu'}</>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
