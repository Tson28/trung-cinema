import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Save } from 'lucide-react'
import { adminService } from '../lib/services'
import toast from 'react-hot-toast'

const emptyForm = {
  title: '', description: '', code: '', discountType: 'percent', discount: 10,
  maxDiscount: '', minOrderValue: '', startDate: '', endDate: '',
  usageLimit: '', isActive: true,
}

export default function PromotionFormPage() {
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
      adminService.getPromotionById(id)
        .then(res => {
          const p = res.data?.data
          if (p) setForm({
            title: p.title, description: p.description || '', code: p.code || '',
            discountType: p.discountType || 'percent', discount: p.discount || 10,
            maxDiscount: p.maxDiscount || '', minOrderValue: p.minOrderValue || '',
            startDate: p.startDate ? new Date(p.startDate).toISOString().split('T')[0] : '',
            endDate: p.endDate ? new Date(p.endDate).toISOString().split('T')[0] : '',
            usageLimit: p.usageLimit || '', isActive: p.isActive !== false,
          })
        })
        .catch(() => toast.error('Không tải được khuyến mãi'))
        .finally(() => setLoading(false))
    }
  }, [id, isEdit])

  const set = (field, value) => {
    setForm(f => ({ ...f, [field]: value }))
    setErrors(e => ({ ...e, [field]: '' }))
  }

  const generateCode = () => {
    const code = form.title
      .toUpperCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^A-Z0-9]/g, '')
      .substring(0, 12)
    set('code', code)
  }

  const validate = () => {
    const errs = {}
    if (!form.title.trim()) errs.title = 'Tên không được để trống'
    if (!form.code.trim()) errs.code = 'Mã không được để trống'
    if (!form.discount || form.discount <= 0) errs.discount = 'Nhập giá trị giảm'
    if (form.startDate && form.endDate && new Date(form.startDate) > new Date(form.endDate))
      errs.endDate = 'Ngày kết thúc phải sau ngày bắt đầu'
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
        discount: Number(form.discount),
        maxDiscount: form.maxDiscount ? Number(form.maxDiscount) : null,
        minOrderValue: form.minOrderValue ? Number(form.minOrderValue) : 0,
        usageLimit: form.usageLimit ? Number(form.usageLimit) : null,
        startDate: form.startDate ? new Date(form.startDate) : new Date(),
        endDate: form.endDate ? new Date(form.endDate) : null,
      }
      if (isEdit) {
        await adminService.updatePromotion(id, payload)
        toast.success('Cập nhật khuyến mãi thành công')
      } else {
        await adminService.createPromotion(payload)
        toast.success('Thêm khuyến mãi mới thành công')
      }
      navigate('/promotions')
    } catch (error) {
      toast.error(error.response?.data?.message || 'Lưu thất bại')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return (
    <div className="space-y-4">
      {[...Array(3)].map((_, i) => <div key={i} className="card p-6 animate-pulse"><div className="h-10 bg-white/5 rounded" /></div>)}
    </div>
  )

  return (
    <div className="max-w-2xl">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate('/promotions')} className="p-2 rounded-lg text-white/40 hover:text-white hover:bg-white/10">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h2 className="text-lg font-semibold text-white">{isEdit ? 'Sửa khuyến mãi' : 'Thêm khuyến mãi'}</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="card p-5 space-y-4">
          <h3 className="text-sm font-semibold text-white/60">Thông tin khuyến mãi</h3>

          <div>
            <label className="block text-xs font-medium text-white/50 mb-1">Tên khuyến mãi *</label>
            <input value={form.title} onChange={e => set('title', e.target.value)}
              className={`input-field text-sm ${errors.title ? 'border-red-500' : ''}`} placeholder="Giảm 20% cuối tuần" />
            {errors.title && <p className="text-red-400 text-xs mt-1">{errors.title}</p>}
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="col-span-2">
              <label className="block text-xs font-medium text-white/50 mb-1">Mã khuyến mãi *</label>
              <input value={form.code} onChange={e => set('code', e.target.value.toUpperCase())}
                className={`input-field text-sm font-mono ${errors.code ? 'border-red-500' : ''}`} placeholder="WEEKEND20" />
              {errors.code && <p className="text-red-400 text-xs mt-1">{errors.code}</p>}
            </div>
            <div className="flex items-end">
              <button type="button" onClick={generateCode} className="btn-secondary text-xs w-full py-2.5">Tạo từ tên</button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-white/50 mb-1">Mô tả</label>
            <textarea value={form.description} onChange={e => set('description', e.target.value)}
              rows={2} className="input-field text-sm resize-none" placeholder="Giảm giá cho đơn hàng..." />
          </div>
        </div>

        <div className="card p-5 space-y-4">
          <h3 className="text-sm font-semibold text-white/60">Giá trị giảm</h3>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-white/50 mb-1">Loại</label>
              <select value={form.discountType} onChange={e => set('discountType', e.target.value)} className="input-field text-sm">
                <option value="percent">Phần trăm (%)</option>
                <option value="fixed">Cố định (đ)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-white/50 mb-1">
                Giảm {form.discountType === 'percent' ? '(%)' : '(đ)'} *
              </label>
              <input type="number" value={form.discount} onChange={e => set('discount', Number(e.target.value))}
                className={`input-field text-sm ${errors.discount ? 'border-red-500' : ''}`} placeholder={form.discountType === 'percent' ? '20' : '50000'} />
              {errors.discount && <p className="text-red-400 text-xs mt-1">{errors.discount}</p>}
            </div>
            <div>
              <label className="block text-xs font-medium text-white/50 mb-1">Giảm tối đa (đ)</label>
              <input type="number" value={form.maxDiscount} onChange={e => set('maxDiscount', e.target.value)}
                className="input-field text-sm" placeholder="50000" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-white/50 mb-1">Đơn hàng tối thiểu (đ)</label>
              <input type="number" value={form.minOrderValue} onChange={e => set('minOrderValue', e.target.value)}
                className="input-field text-sm" placeholder="0" />
            </div>
            <div>
              <label className="block text-xs font-medium text-white/50 mb-1">Giới hạn sử dụng</label>
              <input type="number" value={form.usageLimit} onChange={e => set('usageLimit', e.target.value)}
                className="input-field text-sm" placeholder="Không giới hạn" />
            </div>
          </div>
        </div>

        <div className="card p-5 space-y-4">
          <h3 className="text-sm font-semibold text-white/60">Thời gian hiệu lực</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-white/50 mb-1">Ngày bắt đầu</label>
              <input type="date" value={form.startDate} onChange={e => set('startDate', e.target.value)} className="input-field text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-white/50 mb-1">Ngày kết thúc {errors.endDate && <span className="text-red-400"> - {errors.endDate}</span>}</label>
              <input type="date" value={form.endDate} onChange={e => set('endDate', e.target.value)}
                className={`input-field text-sm ${errors.endDate ? 'border-red-500' : ''}`} />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => set('isActive', !form.isActive)}
              className={`relative w-12 h-6 rounded-full transition-colors ${form.isActive ? 'bg-green-500' : 'bg-white/10'}`}>
              <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${form.isActive ? 'translate-x-6' : 'translate-x-0.5'}`} />
            </button>
            <span className="text-sm text-white/60">{form.isActive ? 'Hoạt động' : 'Tắt'}</span>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3">
          <button type="button" onClick={() => navigate('/promotions')} className="btn-secondary text-sm">Hủy</button>
          <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2 text-sm">
            {saving ? (
              <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Đang lưu...</>
            ) : (
              <><Save className="w-4 h-4" /> {isEdit ? 'Lưu thay đổi' : 'Thêm khuyến mãi'}</>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
