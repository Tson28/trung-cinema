import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Plus, Edit2, Trash2, Search, Tag, ToggleLeft, ToggleRight } from 'lucide-react'
import promotionService from '../../services/promotion.service'
import toast from 'react-hot-toast'

export default function AdminPromotionsPage() {
  const [promotions, setPromotions] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editingPromo, setEditingPromo] = useState(null)
  const [form, setForm] = useState({
    title: '',
    description: '',
    code: '',
    discountType: 'percent',
    discount: 0,
    maxDiscount: '',
    minOrderValue: 0,
    startDate: '',
    endDate: '',
    image: '',
    isActive: true,
    usageLimit: '',
    applicableTo: 'all',
  })

  useEffect(() => { fetchPromotions() }, [])

  const fetchPromotions = async () => {
    setLoading(true)
    try {
      const res = await promotionService.getPromotions({ limit: 100 })
      if (res.data?.success) setPromotions(res.data.data.promotions)
    } catch {}
    setLoading(false)
  }

  const openEdit = (promo) => {
    setEditingPromo(promo)
    setForm({
      title: promo.title || '',
      description: promo.description || '',
      code: promo.code || '',
      discountType: promo.discountType || 'percent',
      discount: promo.discount || 0,
      maxDiscount: promo.maxDiscount || '',
      minOrderValue: promo.minOrderValue || 0,
      startDate: promo.startDate ? promo.startDate.split('T')[0] : '',
      endDate: promo.endDate ? promo.endDate.split('T')[0] : '',
      image: promo.image || '',
      isActive: promo.isActive ?? true,
      usageLimit: promo.usageLimit || '',
      applicableTo: promo.applicableTo || 'all',
    })
    setShowModal(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    const data = {
      ...form,
      maxDiscount: form.maxDiscount ? parseInt(form.maxDiscount) : null,
      usageLimit: form.usageLimit ? parseInt(form.usageLimit) : null,
      minOrderValue: parseInt(form.minOrderValue) || 0,
      discount: parseFloat(form.discount) || 0,
    }
    try {
      if (editingPromo) {
        await promotionService.updatePromotion(editingPromo._id, data)
        toast.success('Cập nhật thành công')
      } else {
        await promotionService.createPromotion(data)
        toast.success('Tạo khuyến mãi thành công')
      }
      setShowModal(false)
      setEditingPromo(null)
      fetchPromotions()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Lỗi')
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Xóa khuyến mãi này?')) return
    try {
      await promotionService.deletePromotion(id)
      toast.success('Xóa thành công')
      fetchPromotions()
    } catch { toast.error('Xóa thất bại') }
  }

  const handleToggle = async (promo) => {
    try {
      await promotionService.updatePromotion(promo._id, { isActive: !promo.isActive })
      toast.success(promo.isActive ? 'Đã tắt khuyến mãi' : 'Đã bật khuyến mãi')
      fetchPromotions()
    } catch { toast.error('Lỗi') }
  }

  const filtered = promotions.filter(p =>
    p.title?.toLowerCase().includes(search.toLowerCase()) ||
    p.code?.toLowerCase().includes(search.toLowerCase())
  )

  const formatDate = (d) => d ? new Date(d).toLocaleDateString('vi-VN') : '—'
  const isExpired = (p) => new Date(p.endDate) < new Date()

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-white">Quản lý Khuyến mãi</h2>
        <button
          onClick={() => {
            setEditingPromo(null)
            setForm({
              title: '', description: '', code: '', discountType: 'percent',
              discount: 0, maxDiscount: '', minOrderValue: 0,
              startDate: '', endDate: '', image: '', isActive: true,
              usageLimit: '', applicableTo: 'all',
            })
            setShowModal(true)
          }}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Thêm khuyến mãi
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary-400" />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Tìm theo tên hoặc mã..." className="input-field pl-10" />
      </div>

      <div className="glass rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-primary-800/50">
              <tr className="text-left text-white/40">
                <th className="px-4 py-3 font-medium">Mã</th>
                <th className="px-4 py-3 font-medium">Tiêu đề</th>
                <th className="px-4 py-3 font-medium">Giảm giá</th>
                <th className="px-4 py-3 font-medium">Hiệu lực</th>
                <th className="px-4 py-3 font-medium">Trạng thái</th>
                <th className="px-4 py-3 font-medium text-right">Hành động</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p._id} className="border-t border-white/5 hover:bg-white/5">
                  <td className="px-4 py-3">
                    <span className="font-mono text-xs text-cinema-red bg-cinema-red/10 px-2 py-1 rounded">{p.code || '—'}</span>
                  </td>
                  <td className="px-4 py-3 font-medium text-white">{p.title}</td>
                  <td className="px-4 py-3 text-accent-400 font-medium">
                    {p.discountType === 'percent' ? `${p.discount}%` : `${p.discount.toLocaleString('vi-VN')}đ`}
                    {p.maxDiscount ? ` (tối đa ${p.maxDiscount.toLocaleString('vi-VN')}đ)` : ''}
                  </td>
                  <td className="px-4 py-3 text-white/50 text-xs">
                    {formatDate(p.startDate)} — {formatDate(p.endDate)}
                    {isExpired(p) && <span className="ml-1 text-red-400"> (Hết hạn)</span>}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => handleToggle(p)}
                      className={`flex items-center gap-1 text-xs font-bold px-2 py-1 rounded ${
                        p.isActive && !isExpired(p)
                          ? 'bg-green-500/10 text-green-400'
                          : 'bg-gray-500/10 text-gray-400'
                      }`}
                    >
                      {p.isActive && !isExpired(p) ? (
                        <><ToggleRight className="w-4 h-4" /> Đang hoạt động</>
                      ) : (
                        <><ToggleLeft className="w-4 h-4" /> Tắt</>
                      )}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => openEdit(p)} className="p-1.5 hover:bg-white/10 rounded text-white/40 hover:text-white transition-colors">
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDelete(p._id)} className="p-1.5 hover:bg-red-500/10 rounded text-white/40 hover:text-red-400 transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && !loading && (
                <tr><td colSpan="6" className="py-12 text-center text-white/30">Chưa có khuyến mãi nào</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60" onClick={() => setShowModal(false)}>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="glass-dark rounded-2xl p-6 w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-xl font-bold text-white mb-4">{editingPromo ? 'Sửa khuyến mãi' : 'Thêm khuyến mãi mới'}</h3>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-sm text-white/60 mb-1">Tiêu đề</label>
                <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="input-field" required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-white/60 mb-1">Mã khuyến mãi</label>
                  <input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} className="input-field uppercase" placeholder="VD: SUMMER20" />
                </div>
                <div>
                  <label className="block text-sm text-white/60 mb-1">Loại giảm giá</label>
                  <select value={form.discountType} onChange={(e) => setForm({ ...form, discountType: e.target.value })} className="input-field">
                    <option value="percent">Phần trăm (%)</option>
                    <option value="fixed">Số tiền cố định (VNĐ)</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-white/60 mb-1">Mức giảm {form.discountType === 'percent' ? '(%)' : '(VNĐ)'}</label>
                  <input type="number" value={form.discount} onChange={(e) => setForm({ ...form, discount: e.target.value })} className="input-field" required />
                </div>
                <div>
                  <label className="block text-sm text-white/60 mb-1">Giảm tối đa (VNĐ)</label>
                  <input type="number" value={form.maxDiscount} onChange={(e) => setForm({ ...form, maxDiscount: e.target.value })} className="input-field" placeholder="Không giới hạn" />
                </div>
              </div>
              <div>
                <label className="block text-sm text-white/60 mb-1">Đơn hàng tối thiểu (VNĐ)</label>
                <input type="number" value={form.minOrderValue} onChange={(e) => setForm({ ...form, minOrderValue: e.target.value })} className="input-field" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-white/60 mb-1">Ngày bắt đầu</label>
                  <input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} className="input-field" required />
                </div>
                <div>
                  <label className="block text-sm text-white/60 mb-1">Ngày kết thúc</label>
                  <input type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} className="input-field" required />
                </div>
              </div>
              <div>
                <label className="block text-sm text-white/60 mb-1">Mô tả</label>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field h-20 resize-none" />
              </div>
              <div>
                <label className="block text-sm text-white/60 mb-1">URL hình ảnh</label>
                <input value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} className="input-field" placeholder="https://..." />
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
