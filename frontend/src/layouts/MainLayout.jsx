import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom'
import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, User, LogOut, Film, Ticket, Heart, Settings, ChevronDown, Menu, X, Clapperboard } from 'lucide-react'
import { useAuthStore } from '../store/auth.store'
import toast from 'react-hot-toast'

export default function MainLayout() {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, isAuthenticated, logout } = useAuthStore()
  const [searchQuery, setSearchQuery] = useState('')
  const [showUserMenu, setShowUserMenu] = useState(false)
  const [showMobileMenu, setShowMobileMenu] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const userMenuRef = useRef(null)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setShowUserMenu(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  useEffect(() => {
    setShowMobileMenu(false)
  }, [location.pathname])

  const handleSearch = (e) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/movies?search=${encodeURIComponent(searchQuery.trim())}`)
      setSearchQuery('')
    }
  }

  const handleLogout = () => {
    logout()
    toast.success('Đăng xuất thành công')
    navigate('/')
    setShowUserMenu(false)
  }

  const navLinks = [
    { to: '/', label: 'Trang chủ' },
    { to: '/movies', label: 'Phim' },
    { to: '/showtimes', label: 'Lịch chiếu' },
    { to: '/promotions', label: 'Khuyến mãi' },
  ]

  const isActive = (path) => location.pathname === path

  return (
    <div className="min-h-screen bg-cinema-darker">
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled ? 'glass-dark shadow-2xl' : 'bg-transparent'
        }`}
      >
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16 md:h-20">
            <Link to="/" className="flex items-center gap-2 group">
              <div className="w-10 h-10 bg-cinema-red rounded-lg flex items-center justify-center shadow-glow group-hover:scale-110 transition-transform">
                <Clapperboard className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold text-white hidden sm:block">
                Trung <span className="text-cinema-red">Cinema</span>
              </span>
            </Link>

            <nav className="hidden lg:flex items-center gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                    isActive(link.to)
                      ? 'text-cinema-red bg-cinema-red/10'
                      : 'text-white/70 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            <div className="flex items-center gap-3">
              <form onSubmit={handleSearch} className="hidden md:flex items-center">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary-400" />
                  <input
                    type="text"
                    placeholder="Tìm phim..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-48 lg:w-64 bg-primary-800/50 border border-primary-700 rounded-full pl-10 pr-4 py-2 text-sm text-white placeholder-primary-400 focus:outline-none focus:border-cinema-red focus:w-80 transition-all duration-300"
                  />
                </div>
              </form>

              {isAuthenticated ? (
                <div className="relative" ref={userMenuRef}>
                  <button
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-white/5 transition-colors"
                  >
                    <div className="w-8 h-8 bg-cinema-red rounded-full flex items-center justify-center text-sm font-bold">
                      {user?.name?.charAt(0).toUpperCase()}
                    </div>
                    <span className="hidden md:block text-sm font-medium text-white/80">{user?.name?.split(' ')[0]}</span>
                    <ChevronDown className={`w-4 h-4 text-white/60 transition-transform ${showUserMenu ? 'rotate-180' : ''}`} />
                  </button>

                  <AnimatePresence>
                    {showUserMenu && (
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        transition={{ duration: 0.15 }}
                        className="dropdown-menu"
                      >
                        <div className="px-4 py-3 border-b border-white/10">
                          <p className="text-sm font-medium text-white">{user?.name}</p>
                          <p className="text-xs text-white/50">{user?.email}</p>
                        </div>
                        <Link to="/profile" className="dropdown-item" onClick={() => setShowUserMenu(false)}>
                          <User className="w-4 h-4" /> Hồ sơ
                        </Link>
                        <Link to="/booking-history" className="dropdown-item" onClick={() => setShowUserMenu(false)}>
                          <Ticket className="w-4 h-4" /> Lịch sử đặt vé
                        </Link>
                        <Link to="/favorites" className="dropdown-item" onClick={() => setShowUserMenu(false)}>
                          <Heart className="w-4 h-4" /> Yêu thích
                        </Link>
                        {user?.role === 'admin' && (
                          <Link to="/admin" className="dropdown-item" onClick={() => setShowUserMenu(false)}>
                            <Settings className="w-4 h-4" /> Quản trị
                          </Link>
                        )}
                        <div className="border-t border-white/10 mt-2 pt-2">
                          <button onClick={handleLogout} className="dropdown-item w-full text-left text-red-400">
                            <LogOut className="w-4 h-4" /> Đăng xuất
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <div className="hidden md:flex items-center gap-2">
                  <Link to="/login" className="px-4 py-2 text-sm font-medium text-white/70 hover:text-white transition-colors">
                    Đăng nhập
                  </Link>
                  <Link to="/register" className="btn-primary text-sm py-2 px-4">
                    Đăng ký
                  </Link>
                </div>
              )}

              <button
                onClick={() => setShowMobileMenu(!showMobileMenu)}
                className="lg:hidden p-2 text-white/70 hover:text-white"
              >
                {showMobileMenu ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        <AnimatePresence>
          {showMobileMenu && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="lg:hidden glass-dark border-t border-white/5"
            >
              <div className="container mx-auto px-4 py-4 space-y-2">
                <form onSubmit={handleSearch} className="mb-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary-400" />
                    <input
                      type="text"
                      placeholder="Tìm phim..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full bg-primary-800/50 border border-primary-700 rounded-full pl-10 pr-4 py-2.5 text-sm text-white placeholder-primary-400 focus:outline-none focus:border-cinema-red"
                    />
                  </div>
                </form>
                {navLinks.map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    className={`block px-4 py-3 rounded-lg font-medium transition-all ${
                      isActive(link.to)
                        ? 'text-cinema-red bg-cinema-red/10'
                        : 'text-white/70 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    {link.label}
                  </Link>
                ))}
                {!isAuthenticated && (
                  <div className="flex gap-2 pt-2 border-t border-white/10">
                    <Link to="/login" className="flex-1 text-center py-3 rounded-lg border border-primary-600 text-white/70 font-medium">
                      Đăng nhập
                    </Link>
                    <Link to="/register" className="flex-1 text-center py-3 rounded-lg bg-cinema-red text-white font-medium">
                      Đăng ký
                    </Link>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main>
        <Outlet />
      </main>

      <footer className="bg-cinema-dark border-t border-white/5 mt-20">
        <div className="container mx-auto px-4 py-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-10 h-10 bg-cinema-red rounded-lg flex items-center justify-center">
                  <Clapperboard className="w-6 h-6 text-white" />
                </div>
                <span className="text-xl font-bold text-white">
                  Trung <span className="text-cinema-red">Cinema</span>
                </span>
              </div>
              <p className="text-sm text-white/60 leading-relaxed">
                Hệ thống rạp chiếu phim hiện đại với công nghệ tiên tiến nhất, mang đến trải nghiệm xem phim đỉnh cao.
              </p>
            </div>

            <div>
              <h4 className="text-white font-semibold mb-4">Phim</h4>
              <ul className="space-y-2 text-sm text-white/60">
                <li><Link to="/movies" className="hover:text-cinema-red transition-colors">Phim đang chiếu</Link></li>
                <li><Link to="/movies?status=coming_soon" className="hover:text-cinema-red transition-colors">Phim sắp chiếu</Link></li>
                <li><Link to="/showtimes" className="hover:text-cinema-red transition-colors">Lịch chiếu</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-semibold mb-4">Hỗ trợ</h4>
              <ul className="space-y-2 text-sm text-white/60">
                <li><span className="hover:text-cinema-red transition-colors cursor-pointer">Câu hỏi thường gặp</span></li>
                <li><span className="hover:text-cinema-red transition-colors cursor-pointer">Liên hệ</span></li>
                <li><span className="hover:text-cinema-red transition-colors cursor-pointer">Chính sách đổi vé</span></li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-semibold mb-4">Liên hệ</h4>
              <ul className="space-y-2 text-sm text-white/60">
                <li>Hotline: 1900 1234</li>
                <li>Email: support@trungcinema.vn</li>
                <li>Địa chỉ: 123 Đồng Khởi, Q1, TP.HCM</li>
              </ul>
              <div className="flex gap-3 mt-4">
                {['facebook', 'youtube', 'instagram'].map((social) => (
                  <div key={social} className="w-9 h-9 rounded-lg bg-white/5 hover:bg-cinema-red/20 flex items-center justify-center cursor-pointer transition-colors">
                    <span className="text-xs text-white/60 capitalize">{social[0].toUpperCase()}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="border-t border-white/5 mt-10 pt-6 text-center text-sm text-white/40">
            © 2024 Trung Cinema. Tất cả quyền được bảo lưu.
          </div>
        </div>
      </footer>
    </div>
  )
}
