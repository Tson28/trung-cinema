import { useState } from 'react'
import { motion } from 'framer-motion'
import { User, Mail, Phone, Lock, Camera, Save, Shield } from 'lucide-react'
import { useAuthStore } from '../store/auth.store'
import authService from '../services/auth.service'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'

export default function ProfilePage() {
  const { user, updateUser, setState } = useAuthStore()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    avatar: user?.avatar || '',
  })
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })
  const [saving, setSaving] = useState(false)
  const [upgrading, setUpgrading] = useState(false)
  const [activeTab, setActiveTab] = useState('profile')

  const handleSaveProfile = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await authService.updateProfile(form)
      updateUser(form)
      toast.success('Cập nhật thông tin thành công')
    } catch (error) {
      toast.error(error.response?.data?.message || 'Cập nhật thất bại')
    }
    setSaving(false)
  }

  const handleChangePassword = async (e) => {
    e.preventDefault()
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error('Mật khẩu xác nhận không khớp')
      return
    }
    setSaving(true)
    try {
      await authService.changePassword(passwordForm)
      toast.success('Đổi mật khẩu thành công')
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
    } catch (error) {
      toast.error(error.response?.data?.message || 'Đổi mật khẩu thất bại')
    }
    setSaving(false)
  }

  const handleBecomeAdmin = async () => {
    if (!confirm('Bạn có chắc muốn nâng cấp tài khoản lên Admin?')) return
    setUpgrading(true)
    try {
      const res = await authService.becomeAdmin()
      const { user: updatedUser, accessToken, refreshToken } = res.data.data
      setState({ user: updatedUser, accessToken, refreshToken, isAuthenticated: true })
      toast.success('Đã nâng cấp lên Admin!')
      // Reload để ensure localStorage được persist + role cập nhật đúng trước khi vào admin
      window.location.href = '/admin'
    } catch (error) {
      toast.error(error.response?.data?.message || 'Nâng cấp thất bại')
    }
    setUpgrading(false)
  }

  return (
    <div className="min-h-screen pt-24 pb-12">
      <div className="container mx-auto px-4 max-w-4xl">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-3xl font-bold text-white mb-2">Hồ sơ cá nhân</h1>
          <p className="text-white/50 mb-8">Quản lý thông tin tài khoản của bạn</p>

          <div className="flex flex-col md:flex-row gap-6">
            {/* Sidebar */}
            <div className="md:w-64 flex-shrink-0">
              <div className="glass rounded-2xl p-6 text-center">
                <div className="w-24 h-24 bg-cinema-red rounded-full flex items-center justify-center mx-auto mb-4 text-4xl font-bold text-white">
                  {user?.name?.charAt(0).toUpperCase()}
                </div>
                <h3 className="font-semibold text-white mb-1">{user?.name}</h3>
                <p className="text-xs text-white/40 mb-4">{user?.email}</p>
                <span className="badge badge-gold text-xs">{user?.role === 'admin' ? 'Quản trị viên' : 'Thành viên'}</span>

                {user?.role !== 'admin' && (
                  <button
                    onClick={handleBecomeAdmin}
                    disabled={upgrading}
                    className="mt-4 w-full py-2.5 rounded-lg bg-cinema-red/10 border border-cinema-red/30 text-cinema-red text-sm font-medium hover:bg-cinema-red/20 transition-colors flex items-center justify-center gap-2"
                  >
                    {upgrading ? (
                      <div className="w-4 h-4 border-2 border-cinema-red border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <Shield className="w-4 h-4" />
                    )}
                    Nâng cấp Admin
                  </button>
                )}
              </div>
            </div>

            {/* Content */}
            <div className="flex-1">
              <div className="flex border-b border-primary-700 mb-6">
                {[
                  { key: 'profile', label: 'Thông tin', icon: User },
                  { key: 'security', label: 'Bảo mật', icon: Lock },
                ].map(tab => (
                  <button
                    key={tab.key}
                    onClick={() => setActiveTab(tab.key)}
                    className={`flex items-center gap-2 px-6 py-3 font-medium text-sm border-b-2 transition-colors ${
                      activeTab === tab.key ? 'text-cinema-red border-cinema-red' : 'text-white/60 border-transparent hover:text-white'
                    }`}
                  >
                    <tab.icon className="w-4 h-4" />
                    {tab.label}
                  </button>
                ))}
              </div>

              {activeTab === 'profile' && (
                <form onSubmit={handleSaveProfile} className="glass-dark rounded-2xl p-6 space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm font-medium text-white/70 mb-2">Họ và tên</label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-primary-400" />
                        <input
                          type="text"
                          value={form.name}
                          onChange={(e) => setForm({ ...form, name: e.target.value })}
                          className="input-field pl-11"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-white/70 mb-2">Email</label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-primary-400" />
                        <input type="email" value={user?.email} disabled className="input-field pl-11 !bg-primary-900/30" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-white/70 mb-2">Số điện thoại</label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-primary-400" />
                        <input
                          type="tel"
                          value={form.phone}
                          onChange={(e) => setForm({ ...form, phone: e.target.value })}
                          placeholder="Nhập số điện thoại"
                          className="input-field pl-11"
                        />
                      </div>
                    </div>
                  </div>
                  <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
                    {saving ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Save className="w-4 h-4" />}
                    Lưu thay đổi
                  </button>
                </form>
              )}

              {activeTab === 'security' && (
                <form onSubmit={handleChangePassword} className="glass-dark rounded-2xl p-6 space-y-5">
                  <h3 className="font-semibold text-white mb-4">Đổi mật khẩu</h3>
                  <div>
                    <label className="block text-sm font-medium text-white/70 mb-2">Mật khẩu hiện tại</label>
                    <input
                      type="password"
                      value={passwordForm.currentPassword}
                      onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                      className="input-field"
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm font-medium text-white/70 mb-2">Mật khẩu mới</label>
                      <input
                        type="password"
                        value={passwordForm.newPassword}
                        onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-white/70 mb-2">Xác nhận mật khẩu</label>
                      <input
                        type="password"
                        value={passwordForm.confirmPassword}
                        onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                        className="input-field"
                      />
                    </div>
                  </div>
                  <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
                    {saving ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Lock className="w-4 h-4" />}
                    Đổi mật khẩu
                  </button>
                </form>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
