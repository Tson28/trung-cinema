import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import {
  LayoutDashboard, Film, Calendar, Ticket, Users, Tag, Building2,
  LogOut, ChevronLeft, ChevronRight, Clapperboard, Menu, X,
} from 'lucide-react'
import { useAuthStore } from '../lib/auth'
import toast from 'react-hot-toast'

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Tổng quan' },
  { to: '/movies', icon: Film, label: 'Phim' },
  { to: '/theaters', icon: Building2, label: 'Rạp chiếu' },
  { to: '/showtimes', icon: Calendar, label: 'Lịch chiếu' },
  { to: '/bookings', icon: Ticket, label: 'Đặt vé' },
  { to: '/users', icon: Users, label: 'Người dùng' },
  { to: '/promotions', icon: Tag, label: 'Khuyến mãi' },
]

export default function AdminLayout() {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuthStore()
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleLogout = () => {
    logout()
    toast.success('Đã đăng xuất')
    navigate('/login')
  }

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/'
    return location.pathname.startsWith(path)
  }

  const sidebarContent = (
    <>
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-white/5">
        <div className="w-9 h-9 bg-cinema-red rounded-lg flex items-center justify-center flex-shrink-0">
          <Clapperboard className="w-5 h-5 text-white" />
        </div>
        {!collapsed && (
          <div>
            <h2 className="font-bold text-white text-sm">Trung Cinema</h2>
            <p className="text-[10px] text-white/40">Admin Panel</p>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
        {navItems.map(({ to, icon: Icon, label }) => (
          <Link
            key={to}
            to={to}
            onClick={() => setMobileOpen(false)}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
              isActive(to)
                ? 'bg-cinema-red/10 text-cinema-red border border-cinema-red/20'
                : 'text-white/50 hover:text-white hover:bg-white/5'
            }`}
          >
            <Icon className={`w-5 h-5 flex-shrink-0 ${isActive(to) ? 'text-cinema-red' : ''}`} />
            {!collapsed && <span>{label}</span>}
          </Link>
        ))}
      </nav>

      {/* Bottom */}
      <div className="p-3 border-t border-white/5 space-y-1">
        {!collapsed && (
          <div className="px-3 py-2 text-[11px] text-white/30">
            <p className="font-medium text-white/60">{user?.name}</p>
            <p>{user?.email}</p>
          </div>
        )}
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-400/70 hover:text-red-400 hover:bg-red-500/5 transition-all w-full"
        >
          <LogOut className="w-5 h-5 flex-shrink-0" />
          {!collapsed && <span>Đăng xuất</span>}
        </button>
      </div>
    </>
  )

  return (
    <div className="flex h-screen overflow-hidden bg-cinema-darker">
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-30 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar desktop */}
      <aside
        className={`hidden lg:flex flex-col bg-cinema-dark border-r border-white/5 transition-all duration-300 z-20 ${
          collapsed ? 'w-[68px]' : 'w-[240px]'
        }`}
      >
        {sidebarContent}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-20 w-6 h-6 bg-cinema-dark border border-white/10 rounded-full flex items-center justify-center text-white/40 hover:text-white z-10"
        >
          {collapsed ? <ChevronRight className="w-3 h-3" /> : <ChevronLeft className="w-3 h-3" />}
        </button>
      </aside>

      {/* Sidebar mobile */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 bg-cinema-dark border-r border-white/5 flex flex-col transition-transform duration-300 lg:hidden ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        } w-[240px]`}
      >
        {sidebarContent}
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="flex items-center justify-between px-6 py-4 bg-cinema-dark border-b border-white/5">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 text-white/50 hover:text-white"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-base font-semibold text-white/70">
              {navItems.find(n => isActive(n.to))?.label || 'Admin'}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-cinema-red rounded-full flex items-center justify-center text-xs font-bold">
              {user?.name?.charAt(0)?.toUpperCase() || 'A'}
            </div>
            <div className="hidden sm:block">
              <p className="text-sm font-medium text-white">{user?.name}</p>
              <p className="text-xs text-white/40">{user?.email}</p>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
