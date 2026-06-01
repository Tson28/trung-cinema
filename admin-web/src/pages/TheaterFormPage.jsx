import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Save, Plus, Trash2 } from 'lucide-react'
import { adminService } from '../lib/services'
import toast from 'react-hot-toast'

const emptyRoom = { roomName: '', seatLayout: 'standard', totalSeats: 100, rows: 10, seatsPerRow: 10, amenities: [] }
const AMENITIES = ['IMAX', 'Dolby Atmos', '4DX', '3D', '2D', 'Ghế massage', 'Ghế da', 'Ghế đôi', 'Âm thanh vòm', 'Laser']

export default function TheaterFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = Boolean(id)

  const [form, setForm] = useState({
    name: '', city: 'TP. Hồ Chí Minh', address: '', phone: '', email: '',
    image: '', rooms: [{ ...emptyRoom }],
  })
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (!isEdit) return
    setLoading(true)
    adminService.getTheaterById(id)
      .then(res => {
        const t = res.data?.data
        if (t) {
          setForm({
            name: t.name || '',
            city: t.city || 'TP. Hồ Chí Minh',
            address: t.address || '',
            phone: t.phone || '',
            email: t.email || '',
            image: t.image || '',
            rooms: t.rooms?.length
              ? t.rooms.map(r => ({ ...r, amenities: r.amenities || [] }))
              : [{ ...emptyRoom }],
          })
        }
      })
      .catch(() => toast.error('Không tải được rạp'))
      .finally(() => setLoading(false))
  }, [id, isEdit])

  const setField = (field, value) => {
    setForm(f => ({ ...f, [field]: value }))
    setErrors(e => ({ ...e, [field]: '' }))
  }

  const updateRoom = (index, field, value) => {
    setForm(f => {
      const rooms = [...f.rooms]
      rooms[index] = { ...rooms[index], [field]: value }
      return { ...f, rooms }
    })
  }

  const addRoom = () => setForm(f => ({
    ...f,
    rooms: [...f.rooms, { ...emptyRoom, roomName: `Phòng ${f.rooms.length + 1}` }],
  }))

  const removeRoom = (i) => setForm(f => ({ ...f, rooms: f.rooms.filter((_, idx) => idx !== i) }))

  const toggleAmenity = (roomIndex, amenity) => {
    setForm(f => {
      const rooms = [...f.rooms]
      const current = rooms[roomIndex].amenities || []
      rooms[roomIndex] = {
        ...rooms[roomIndex],
        amenities: current.includes(amenity) ? current.filter(a => a !== amenity) : [...current, amenity],
      }
      return { ...f, rooms }
    })
  }

  const validate = () => {
    const errs = {}
    if (!form.name.trim()) errs.name = 'Tên rạp không được để trống'
    if (!form.address.trim()) errs.address = 'Địa chỉ không được để trống'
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
        rooms: form.rooms.map(r => ({
          ...r,
          totalSeats: Number(r.rows) * Number(r.seatsPerRow),
        })),
      }
      if (isEdit) {
        await adminService.updateTheater(id, payload)
        toast.success('Cập nhật rạp thành công')
      } else {
        await adminService.createTheater(payload)
        toast.success('Thêm rạp mới thành công')
      }
      navigate('/theaters')
    } catch (error) {
      toast.error(error.response?.data?.message || 'Lưu thất bại')
    } finally {
      setSaving(false)
    }
  }

  const getAmenityClass = (room, amenity) => {
    const active = (room.amenities || []).includes(amenity)
    return active
      ? 'bg-cinema-red/20 text-cinema-red border border-cinema-red/30'
      : 'bg-white/5 text-white/40 border border-white/5 hover:text-white/60'
  }

  const getErrorClass = (field) => errors[field] ? 'border-red-500' : ''

  return (
    <div className="max-w-3xl">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate('/theaters')} className="p-2 rounded-lg text-white/40 hover:text-white hover:bg-white/10">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h2 className="text-lg font-semibold text-white">{isEdit ? 'Sửa rạp' : 'Thêm rạp mới'}</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Theater Info */}
        <div className="card p-5 space-y-4">
          <h3 className="text-sm font-semibold text-white/60">Thông tin rạp</h3>
          <div>
            <label className="block text-xs font-medium text-white/50 mb-1">Tên rạp *</label>
            <input
              value={form.name}
              onChange={e => setField('name', e.target.value)}
              className={`input-field text-sm ${getErrorClass('name')}`}
              placeholder="Trung Cinema Quận 1"
            />
            {errors.name && <p className="text-red-400 text-xs mt-1">{errors.name}</p>}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-white/50 mb-1">Thành phố</label>
              <select
                value={form.city}
                onChange={e => setField('city', e.target.value)}
                className="input-field text-sm"
              >
                {['TP. Hồ Chí Minh', 'Hà Nội', 'Đà Nẵng', 'Cần Thơ', 'Nha Trang', 'Hải Phòng', 'Biên Hòa', 'Vũng Tàu', 'Quảng Ninh'].map(c => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-white/50 mb-1">Số điện thoại</label>
              <input
                value={form.phone}
                onChange={e => setField('phone', e.target.value)}
                className="input-field text-sm"
                placeholder="028 3822 1234"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-white/50 mb-1">Địa chỉ *</label>
            <input
              value={form.address}
              onChange={e => setField('address', e.target.value)}
              className={`input-field text-sm ${getErrorClass('address')}`}
              placeholder="123 Đường ABC, Quận 1, TP.HCM"
            />
            {errors.address && <p className="text-red-400 text-xs mt-1">{errors.address}</p>}
          </div>
          <div>
            <label className="block text-xs font-medium text-white/50 mb-1">Email</label>
            <input
              value={form.email}
              onChange={e => setField('email', e.target.value)}
              className="input-field text-sm"
              placeholder="quan1@trungcinema.vn"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-white/50 mb-1">Ảnh rạp (URL)</label>
            <input
              value={form.image}
              onChange={e => setField('image', e.target.value)}
              className="input-field text-sm"
              placeholder="https://..."
            />
            {form.image && (
              <img
                src={form.image}
                alt="theater"
                className="mt-2 w-full h-32 rounded-lg object-cover"
                onError={e => { e.target.src = 'https://placehold.co/600x200/111827/dc2626?text=Invalid' }}
              />
            )}
          </div>
        </div>

        {/* Rooms */}
        <div className="card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white/60">Phòng chiếu</h3>
            <button type="button" onClick={addRoom} className="btn-secondary text-xs flex items-center gap-1">
              <Plus className="w-3 h-3" /> Thêm phòng
            </button>
          </div>
          {form.rooms.map((room, i) => (
            <div key={i} className="border border-white/5 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-white/40">Phòng {i + 1}</p>
                {form.rooms.length > 1 && (
                  <button type="button" onClick={() => removeRoom(i)} className="text-red-400/50 hover:text-red-400">
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[10px] font-medium text-white/40 mb-1">Tên phòng</label>
                  <input
                    value={room.roomName}
                    onChange={e => updateRoom(i, 'roomName', e.target.value)}
                    className="input-field text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-medium text-white/40 mb-1">Loại ghế</label>
                  <select
                    value={room.seatLayout}
                    onChange={e => updateRoom(i, 'seatLayout', e.target.value)}
                    className="input-field text-sm"
                  >
                    <option value="standard">Standard</option>
                    <option value="vip">VIP</option>
                    <option value="imax">IMAX</option>
                    <option value="4dx">4DX</option>
                    <option value="couple">Couple</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-medium text-white/40 mb-1">Số hàng</label>
                  <input
                    type="number"
                    value={room.rows}
                    onChange={e => updateRoom(i, 'rows', Number(e.target.value))}
                    className="input-field text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-medium text-white/40 mb-1">Ghế/hàng</label>
                  <input
                    type="number"
                    value={room.seatsPerRow}
                    onChange={e => updateRoom(i, 'seatsPerRow', Number(e.target.value))}
                    className="input-field text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-medium text-white/40 mb-1">Tiện ích</label>
                <div className="flex flex-wrap gap-1.5">
                  {AMENITIES.map(amenity => (
                    <button
                      type="button"
                      key={amenity}
                      onClick={() => toggleAmenity(i, amenity)}
                      className={`px-2 py-1 rounded text-[10px] font-medium transition-all ${getAmenityClass(room, amenity)}`}
                    >
                      {amenity}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3">
          <button type="button" onClick={() => navigate('/theaters')} className="btn-secondary text-sm">Hủy</button>
          <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2 text-sm">
            {saving ? (
              <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Đang lưu...</>
            ) : (
              <><Save className="w-4 h-4" /> {isEdit ? 'Lưu thay đổi' : 'Thêm rạp'}</>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
