import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Plus, Edit2, Trash2, Search, MapPin, Building2 } from 'lucide-react'
import theaterService from '../../services/theater.service'
import toast from 'react-hot-toast'

const SEAT_LAYOUTS = [
  { value: 'standard', label: 'Standard (10x10)' },
  { value: 'vip', label: 'VIP' },
  { value: 'couple', label: 'Couple (Đôi)' },
  { value: 'imax', label: 'IMAX' },
  { value: '4dx', label: '4DX' },
]

export default function AdminTheatersPage() {
  const [theaters, setTheaters] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editingTheater, setEditingTheater] = useState(null)
  const [form, setForm] = useState({
    name: '',
    city: '',
    address: '',
    phone: '',
    email: '',
    image: '',
    rooms: [],
  })
  const [roomForm, setRoomForm] = useState({
    roomName: '',
    seatLayout: 'standard',
    totalSeats: 100,
    rows: 10,
    seatsPerRow: 10,
    amenities: '',
  })

  useEffect(() => { fetchTheaters() }, [])

  const fetchTheaters = async () => {
    setLoading(true)
    try {
      const res = await theaterService.getTheaters({ limit: 100 })
      if (res.data?.success) setTheaters(res.data.data.theaters)
    } catch {}
    setLoading(false)
  }

  const openEdit = (theater) => {
    setEditingTheater(theater)
    setForm({
      name: theater.name || '',
      city: theater.city || '',
      address: theater.address || '',
      phone: theater.phone || '',
      email: theater.email || '',
      image: theater.image || '',
      rooms: theater.rooms || [],
    })
    setShowModal(true)
  }

  const addRoom = () => {
    if (!roomForm.roomName) { toast.error('Nhập tên phòng'); return }
    const rooms = [...form.rooms, {
      roomName: roomForm.roomName,
      seatLayout: roomForm.seatLayout,
      totalSeats: parseInt(roomForm.totalSeats) || 100,
      rows: parseInt(roomForm.rows) || 10,
      seatsPerRow: parseInt(roomForm.seatsPerRow) || 10,
      amenities: roomForm.amenities.split(',').map(a => a.trim()).filter(Boolean),
    }]
    setForm({ ...form, rooms })
    setRoomForm({ roomName: '', seatLayout: 'standard', totalSeats: 100, rows: 10, seatsPerRow: 10, amenities: '' })
  }

  const removeRoom = (index) => {
    setForm({ ...form, rooms: form.rooms.filter((_, i) => i !== index) })
  }

  const handleSave = async (e) => {
    e.preventDefault()
    try {
      if (editingTheater) {
        await theaterService.updateTheater(editingTheater._id, form)
        toast.success('Cập nhật rạp thành công')
      } else {
        await theaterService.createTheater(form)
        toast.success('Thêm rạp thành công')
      }
      setShowModal(false)
      setEditingTheater(null)
      fetchTheaters()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Lỗi')
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Xóa rạp này?')) return
    try {
      await theaterService.deleteTheater(id)
      toast.success('Xóa thành công')
      fetchTheaters()
    } catch { toast.error('Xóa thất bại') }
  }

  const filtered = theaters.filter(t =>
    t.name?.toLowerCase().includes(search.toLowerCase()) ||
    t.city?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-white">Quản lý Rạp chiếu</h2>
        <button
          onClick={() => {
            setEditingTheater(null)
            setForm({ name: '', city: '', address: '', phone: '', email: '', image: '', rooms: [] })
            setShowModal(true)
          }}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Thêm rạp
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary-400" />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Tìm theo tên rạp hoặc thành phố..." className="input-field pl-10" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((t) => (
          <div key={t._id} className="glass rounded-xl overflow-hidden">
            {t.image && (
              <img src={t.image} alt={t.name} className="w-full h-40 object-cover" onError={(e) => { e.target.style.display = 'none' }} />
            )}
            <div className="p-4">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h3 className="font-bold text-white text-lg">{t.name}</h3>
                  <p className="text-sm text-cinema-red flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3 h-3" /> {t.city}
                  </p>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => openEdit(t)} className="p-1.5 hover:bg-white/10 rounded text-white/40 hover:text-white transition-colors">
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleDelete(t._id)} className="p-1.5 hover:bg-red-500/10 rounded text-white/40 hover:text-red-400 transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              {t.address && <p className="text-xs text-white/40 mb-3">{t.address}</p>}
              <div className="flex flex-wrap gap-1">
                {(t.rooms || []).map((r, i) => (
                  <span key={i} className="px-2 py-0.5 rounded text-xs bg-primary-700/50 text-white/60">
                    {r.roomName}
                  </span>
                ))}
              </div>
              <p className="text-xs text-white/30 mt-2">{(t.rooms || []).length} phòng</p>
            </div>
          </div>
        ))}
        {filtered.length === 0 && !loading && (
          <div className="col-span-full text-center py-16 text-white/30">Chưa có rạp nào</div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 overflow-y-auto py-8" onClick={() => setShowModal(false)}>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-dark rounded-2xl p-6 w-full max-w-2xl mx-4" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-xl font-bold text-white mb-4">{editingTheater ? 'Sửa rạp chiếu' : 'Thêm rạp chiếu mới'}</h3>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-white/60 mb-1">Tên rạp</label>
                  <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" required />
                </div>
                <div>
                  <label className="block text-sm text-white/60 mb-1">Thành phố</label>
                  <input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="input-field" required placeholder="VD: TP. Hồ Chí Minh" />
                </div>
              </div>
              <div>
                <label className="block text-sm text-white/60 mb-1">Địa chỉ</label>
                <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="input-field" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-white/60 mb-1">Số điện thoại</label>
                  <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="input-field" />
                </div>
                <div>
                  <label className="block text-sm text-white/60 mb-1">Email</label>
                  <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input-field" />
                </div>
              </div>
              <div>
                <label className="block text-sm text-white/60 mb-1">URL hình ảnh</label>
                <input value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} className="input-field" placeholder="https://..." />
              </div>

              {/* Rooms */}
              <div>
                <label className="block text-sm text-white/60 mb-2">Phòng chiếu ({form.rooms.length})</label>
                <div className="flex gap-2 mb-3 flex-wrap">
                  {form.rooms.map((r, i) => (
                    <div key={i} className="flex items-center gap-1 px-3 py-1 rounded-lg bg-primary-800/50 border border-primary-600 text-sm text-white/70">
                      <span>{r.roomName}</span>
                      <span className="text-xs text-white/40">({r.totalSeats} ghế)</span>
                      <button type="button" onClick={() => removeRoom(i)} className="ml-1 text-red-400 hover:text-red-300 font-bold">×</button>
                    </div>
                  ))}
                </div>
                <div className="glass rounded-xl p-3 space-y-3">
                  <div className="grid grid-cols-4 gap-2">
                    <div className="col-span-2">
                      <input value={roomForm.roomName} onChange={(e) => setRoomForm({ ...roomForm, roomName: e.target.value })} className="input-field text-sm" placeholder="Tên phòng (VD: Phòng 1)" />
                    </div>
                    <div>
                      <select value={roomForm.seatLayout} onChange={(e) => setRoomForm({ ...roomForm, seatLayout: e.target.value })} className="input-field text-sm">
                        {SEAT_LAYOUTS.map(l => <option key={l.value} value={l.value}>{l.label}</option>)}
                      </select>
                    </div>
                    <div>
                      <input type="number" value={roomForm.totalSeats} onChange={(e) => setRoomForm({ ...roomForm, totalSeats: parseInt(e.target.value) || 0 })} className="input-field text-sm" placeholder="Tổng ghế" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="grid grid-cols-2 gap-2">
                      <input type="number" value={roomForm.rows} onChange={(e) => setRoomForm({ ...roomForm, rows: parseInt(e.target.value) || 0 })} className="input-field text-sm" placeholder="Số dãy" />
                      <input type="number" value={roomForm.seatsPerRow} onChange={(e) => setRoomForm({ ...roomForm, seatsPerRow: parseInt(e.target.value) || 0 })} className="input-field text-sm" placeholder="Ghế/dãy" />
                    </div>
                    <input value={roomForm.amenities} onChange={(e) => setRoomForm({ ...roomForm, amenities: e.target.value })} className="input-field text-sm" placeholder="Tiện ích: 3D, Ghế massage" />
                  </div>
                  <button type="button" onClick={addRoom} className="btn-secondary w-full text-sm py-2">+ Thêm phòng</button>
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
