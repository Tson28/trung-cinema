import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Mail, Lock, Eye, EyeOff, Clapperboard } from 'lucide-react'
import { useAuthStore } from '../store/auth.store'
import toast from 'react-hot-toast'

export default function LoginPage() {
  const navigate = useNavigate()
  const { login, isLoading } = useAuthStore()
  const [form, setForm] = useState({ email: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const res = await login(form.email, form.password)
      const freshUser = useAuthStore.getState().user
      const role = freshUser?.role || 'user'
      navigate(role === 'admin' ? '/admin' : '/')
    } catch (error) {
      // Error handled in store
    }
  }

  const fillTestAccount = (role) => {
    if (role === 'admin') {
      setForm({ email: 'admin@trungcinema.vn', password: 'admin123' })
    } else {
      setForm({ email: 'user@trungcinema.vn', password: 'user123' })
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-cinema-darker px-4">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cinema-red/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent-500/5 rounded-full blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative w-full max-w-md"
      >
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-4">
            <div className="w-12 h-12 bg-cinema-red rounded-xl flex items-center justify-center shadow-glow">
              <Clapperboard className="w-7 h-7 text-white" />
            </div>
          </Link>
          <h1 className="text-3xl font-bold text-white mb-2">Chào mừng trở lại</h1>
          <p className="text-white/50">Đăng nhập để tiếp tục đặt vé</p>
        </div>

        <div className="glass-dark rounded-2xl p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-white/70 mb-2">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-primary-400" />
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="Nhập email của bạn"
                  className="input-field pl-11"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-white/70 mb-2">Mật khẩu</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-primary-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Nhập mật khẩu"
                  className="input-field pl-11 pr-11"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-primary-400 hover:text-white"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary w-full py-3.5 text-base"
            >
              {isLoading ? 'Đang đăng nhập...' : 'Đăng nhập'}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-white/10">
            <p className="text-center text-sm text-white/40 mb-3">Tài khoản test nhanh</p>
            <div className="flex gap-3">
              <button
                onClick={() => fillTestAccount('admin')}
                className="flex-1 py-2 rounded-lg bg-cinema-red/10 border border-cinema-red/20 text-cinema-red text-sm hover:bg-cinema-red/20 transition-colors"
              >
                Admin
              </button>
              <button
                onClick={() => fillTestAccount('user')}
                className="flex-1 py-2 rounded-lg bg-primary-800/50 border border-primary-700 text-white/60 text-sm hover:bg-primary-800 transition-colors"
              >
                User
              </button>
            </div>
          </div>

          <p className="text-center text-sm text-white/40 mt-6">
            Chưa có tài khoản?{' '}
            <Link to="/register" className="text-cinema-red hover:underline font-medium">
              Đăng ký ngay
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  )
}
