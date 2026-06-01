import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Save, Image } from 'lucide-react'
import { adminService } from '../lib/services'
import toast from 'react-hot-toast'

const GENRES = ['Hành Động', 'Khoa Học Viễn Tưởng', 'Phiêu Lưu', 'Tình Cảm', 'Drama', 'Hài Hước', 'Anime', 'Hoạt Hình', 'Thriller', 'Lịch Sử', 'Chiến Tranh', 'Gia Đình', 'Tiểu Sử']
const AGE_RATINGS = [{ value: 'P', label: 'P - Mọi lứa tuổi' }, { value: 'K', label: 'K - Hạn chế' }, { value: '13', label: '13+ - Từ 13 tuổi' }, { value: '16', label: '16+ - Từ 16 tuổi' }, { value: '18', label: '18+ - Từ 18 tuổi' }, { value: 'C', label: 'C - Cấm' }]
const STATUSES = [{ value: 'now_showing', label: 'Đang chiếu' }, { value: 'coming_soon', label: 'Sắp chiếu' }, { value: 'ended', label: 'Đã kết thúc' }]

const emptyForm = {
  title: '', slug: '', description: '', genres: [], duration: 120,
  trailer: '', poster: '', backdrop: '', cast: '', director: '',
  language: 'Phụ đề Việt', ageRating: 'P', releaseDate: '',
  status: 'now_showing', rating: 0,
}

export default function MovieFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = Boolean(id)

  const [form, setForm] = useState(emptyForm)
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (isEdit) {
      setLoading(true)
      adminService.getMovieById(id)
        .then(res => {
          const m = res.data?.data
          if (m) {
            setForm({
              ...m,
              cast: Array.isArray(m.cast) ? m.cast.join(', ') : (m.cast || ''),
              releaseDate: m.releaseDate ? new Date(m.releaseDate).toISOString().split('T')[0] : '',
            })
          }
        })
        .catch(() => toast.error('Không tải được phim'))
        .finally(() => setLoading(false))
    }
  }, [id, isEdit])

  const set = (field, value) => {
    setForm(f => ({ ...f, [field]: value }))
    setErrors(e => ({ ...e, [field]: '' }))
  }

  const toggleGenre = (genre) => {
    setForm(f => ({
      ...f,
      genres: f.genres.includes(genre) ? f.genres.filter(g => g !== genre) : [...f.genres, genre],
    }))
  }

  const validate = () => {
    const errs = {}
    if (!form.title.trim()) errs.title = 'Tên phim không được để trống'
    if (!form.duration || form.duration < 1) errs.duration = 'Thời lượng phải lớn hơn 0'
    if (form.genres.length === 0) errs.genres = 'Chọn ít nhất 1 thể loại'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setSaving(true)
    try {
      const payload = {
        ...form,
        cast: form.cast.split(',').map(s => s.trim()).filter(Boolean),
      }
      if (isEdit) {
        await adminService.updateMovie(id, payload)
        toast.success('Cập nhật phim thành công')
      } else {
        await adminService.createMovie(payload)
        toast.success('Thêm phim mới thành công')
      }
      navigate('/movies')
    } catch (error) {
      toast.error(error.response?.data?.message || 'Lưu thất bại')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="card p-6 animate-pulse">
            <div className="h-4 bg-white/5 rounded w-32 mb-3" />
            <div className="h-10 bg-white/5 rounded" />
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="max-w-4xl">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate('/movies')} className="p-2 rounded-lg text-white/40 hover:text-white hover:bg-white/10">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h2 className="text-lg font-semibold text-white">{isEdit ? 'Sửa phim' : 'Thêm phim mới'}</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Left column */}
          <div className="space-y-5">
            <div className="card p-5 space-y-4">
              <h3 className="text-sm font-semibold text-white/60">Thông tin cơ bản</h3>

              <div>
                <label className="block text-xs font-medium text-white/50 mb-1">Tên phim *</label>
                <input value={form.title} onChange={e => set('title', e.target.value)} className={`input-field text-sm ${errors.title ? 'border-red-500' : ''}`} placeholder="vd: Avengers: Endgame" />
                {errors.title && <p className="text-red-400 text-xs mt-1">{errors.title}</p>}
              </div>

              <div>
                <label className="block text-xs font-medium text-white/50 mb-1">Slug (URL)</label>
                <input value={form.slug} onChange={e => set('slug', e.target.value)} className="input-field text-sm" placeholder="avengers-endgame" />
                <p className="text-white/20 text-[10px] mt-1">Để trống để tự tạo từ tên phim</p>
              </div>

              <div>
                <label className="block text-xs font-medium text-white/50 mb-1">Mô tả</label>
                <textarea value={form.description} onChange={e => set('description', e.target.value)} rows={4} className="input-field text-sm resize-none" placeholder="Mô tả nội dung phim..." />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-white/50 mb-1">Thời lượng (phút) *</label>
                  <input type="number" value={form.duration} onChange={e => set('duration', Number(e.target.value))} className={`input-field text-sm ${errors.duration ? 'border-red-500' : ''}`} placeholder="120" />
                  {errors.duration && <p className="text-red-400 text-xs mt-1">{errors.duration}</p>}
                </div>
                <div>
                  <label className="block text-xs font-medium text-white/50 mb-1">Ngày phát hành</label>
                  <input type="date" value={form.releaseDate} onChange={e => set('releaseDate', e.target.value)} className="input-field text-sm" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-white/50 mb-1">Ngôn ngữ</label>
                  <select value={form.language} onChange={e => set('language', e.target.value)} className="input-field text-sm">
                    <option>Phụ đề Việt</option>
                    <option>Lồng tiếng Việt</option>
                    <option>Tiếng Anh</option>
                    <option>Tiếng Hàn</option>
                    <option>Tiếng Nhật</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-white/50 mb-1">Độ tuổi</label>
                  <select value={form.ageRating} onChange={e => set('ageRating', e.target.value)} className="input-field text-sm">
                    {AGE_RATINGS.map(a => <option key={a.value} value={a.value}>{a.label}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-white/50 mb-1">Trạng thái</label>
                <select value={form.status} onChange={e => set('status', e.target.value)} className="input-field text-sm">
                  {STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
              </div>
            </div>

            <div className="card p-5 space-y-4">
              <h3 className="text-sm font-semibold text-white/60">Đạo diễn & Diễn viên</h3>
              <div>
                <label className="block text-xs font-medium text-white/50 mb-1">Đạo diễn</label>
                <input value={form.director} onChange={e => set('director', e.target.value)} className="input-field text-sm" placeholder="Christopher Nolan" />
              </div>
              <div>
                <label className="block text-xs font-medium text-white/50 mb-1">Diễn viên (cách nhau bởi dấu phẩy)</label>
                <input value={form.cast} onChange={e => set('cast', e.target.value)} className="input-field text-sm" placeholder="Robert Downey Jr., Chris Evans..." />
              </div>
            </div>
          </div>

          {/* Right column */}
          <div className="space-y-5">
            <div className="card p-5 space-y-4">
              <h3 className="text-sm font-semibold text-white/60">Hình ảnh & Trailer</h3>

              <div>
                <label className="block text-xs font-medium text-white/50 mb-1">Poster (URL)</label>
                <input value={form.poster} onChange={e => set('poster', e.target.value)} className="input-field text-sm" placeholder="https://..." />
                {form.poster && (
                  <img src={form.poster} alt="poster" className="mt-2 w-24 h-36 rounded-lg object-cover" onError={e => { e.target.src = 'https://placehold.co/96x144/111827/dc2626?text=Invalid' }} />
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-white/50 mb-1">Backdrop (URL)</label>
                <input value={form.backdrop} onChange={e => set('backdrop', e.target.value)} className="input-field text-sm" placeholder="https://..." />
                {form.backdrop && (
                  <img src={form.backdrop} alt="backdrop" className="mt-2 w-full h-24 rounded-lg object-cover" onError={e => { e.target.src = 'https://placehold.co/400x100/111827/dc2626?text=Invalid' }} />
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-white/50 mb-1">Trailer (YouTube URL)</label>
                <input value={form.trailer} onChange={e => set('trailer', e.target.value)} className="input-field text-sm" placeholder="https://www.youtube.com/watch?v=..." />
                <p className="text-white/20 text-[10px] mt-1">Dán link YouTube đầy đủ hoặc rút gọn</p>
              </div>
            </div>

            <div className="card p-5 space-y-4">
              <h3 className="text-sm font-semibold text-white/60">Thể loại *</h3>
              <div className="flex flex-wrap gap-2">
                {GENRES.map(genre => (
                  <button
                    key={genre}
                    type="button"
                    onClick={() => toggleGenre(genre)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      form.genres.includes(genre)
                        ? 'bg-cinema-red text-white border border-cinema-red'
                        : 'bg-white/5 text-white/50 hover:text-white hover:bg-white/10 border border-white/5'
                    }`}
                  >
                    {genre}
                  </button>
                ))}
              </div>
              {errors.genres && <p className="text-red-400 text-xs">{errors.genres}</p>}
            </div>

            <div className="card p-5">
              <h3 className="text-sm font-semibold text-white/60 mb-3">Đánh giá</h3>
              <div>
                <label className="block text-xs font-medium text-white/50 mb-1">Điểm (0 - 10)</label>
                <input type="number" min="0" max="10" step="0.1" value={form.rating} onChange={e => set('rating', Number(e.target.value))} className="input-field text-sm w-32" />
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button type="button" onClick={() => navigate('/movies')} className="btn-secondary text-sm">Hủy</button>
          <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2 text-sm">
            {saving ? (
              <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Đang lưu...</>
            ) : (
              <><Save className="w-4 h-4" /> {isEdit ? 'Lưu thay đổi' : 'Thêm phim'}</>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
