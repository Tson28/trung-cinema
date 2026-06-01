import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  LayoutDashboard, Film, Calendar, Ticket, Users, Settings, LogOut,
  ChevronRight, Clapperboard, Menu, X, BarChart3, Tag, Building2
} from 'lucide-react'
import { useAuthStore } from '../store/auth.store'
import toast from 'react-hot-toast'

const adminNavItems = [
  { to: '/admin', icon: LayoutDashboard, label: 'Dashboard', exact: true },
  { to: '/admin/movies', icon: Film, label: 'Quản lý Phim' },
  { to: '/admin/showtimes', icon: Calendar, label: 'Quản lý Lịch chiếu' },
  { to: '/admin/bookings', icon: Ticket, label: 'Quản lý Đặt vé' },
  { to: '/admin/users', icon: Users, label: 'Quản lý Người dùng' },
  { to: '/admin/promotions', icon: Tag, label: 'Quản lý Khuyến mãi' },
  { to: '/admin/theaters', icon: Building2, label: 'Quản lý Rạp chiếu' },
]

export default function AdminLayout() {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuthStore()
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    if (user?.role !== 'admin') {
      navigate('/')
    }
  }, [user, navigate])

  const handleLogout = () => {
    logout()
    toast.success('Đăng xuất thành công')
    navigate('/')
  }

  const isActive = (item) => {
    if (item.exact) return location.pathname === item.to
    return location.pathname.startsWith(item.to)
  }

  return (
    <div className="min-h-screen bg-primary-950 flex">
      <aside className={`fixed lg:static inset-y-0 left-0 z-40 bg-cinema-dark border-r border-white/5 transition-all duration-300 ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'} ${sidebarOpen ? 'w-64' : 'w-20'}`}>
        <div className="flex items-center gap-3 p-4 border-b border-white/5">
          <div className="w-10 h-10 bg-cinema-red rounded-lg flex items-center justify-center flex-shrink-0">
            <Clapperboard className="w-6 h-6 text-white" />
          </div>
          {sidebarOpen && (
            <div>
              <h2 className="font-bold text-white">Trung Cinema</h2>
              <p className="text-xs text-white/50">Admin Panel</p>
            </div>
          )}
        </div>

        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="hidden lg:flex absolute -right-3 top-20 w-6 h-6 bg-cinema-card border border-white/10 rounded-full items-center justify-center text-white/60 hover:text-white"
        >
          <ChevronRight className={`w-3 h-3 transition-transform ${sidebarOpen ? '' : 'rotate-180'}`} />
        </button>

        <nav className="p-3 space-y-1">
          {adminNavItems.map((item) => {
            const Icon = item.icon
            const active = isActive(item)
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${
                  active
                    ? 'bg-cinema-red/10 text-cinema-red border border-cinema-red/20'
                    : 'text-white/60 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className={`w-5 h-5 flex-shrink-0 ${active ? 'text-cinema-red' : ''}`} />
                {sidebarOpen && <span className="font-medium text-sm">{item.label}</span>}
              </Link>
            )
          })}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-3 border-t border-white/5">
          <Link
            to="/"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-white/60 hover:text-white hover:bg-white/5 transition-all mb-2"
          >
            <LayoutDashboard className="w-5 h-5 flex-shrink-0" />
            {sidebarOpen && <span className="font-medium text-sm">Về website</span>}
          </Link>
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-red-400 hover:bg-red-500/10 transition-all w-full"
          >
            <LogOut className="w-5 h-5 flex-shrink-0" />
            {sidebarOpen && <span className="font-medium text-sm">Đăng xuất</span>}
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-cinema-dark border-b border-white/5 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 text-white/60 hover:text-white"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-lg font-semibold text-white/80">
              {adminNavItems.find(item => isActive(item))?.label || 'Admin'}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-cinema-red rounded-full flex items-center justify-center text-sm font-bold">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div className="hidden sm:block">
              <p className="text-sm font-medium text-white">{user?.name}</p>
              <p className="text-xs text-white/50">{user?.email}</p>
            </div>
          </div>
        </header>

        <main className="flex-1 p-6 overflow-auto">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
          >
            <Outlet />
          </motion.div>
        </main>
      </div>

      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}
    </div>
  )
}
