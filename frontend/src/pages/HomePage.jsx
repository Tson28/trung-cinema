import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronLeft, ChevronRight, Play, Star, Ticket, Calendar, MapPin, ArrowRight, Film, Gift, Clapperboard } from 'lucide-react'
import MovieCard from '../components/MovieCard'
import { mockMovies, mockPromotions, mockTheaters } from '../mock/data'
import movieService from '../services/movie.service'
import promotionService from '../services/promotion.service'
import theaterService from '../services/theater.service'

function getYouTubeEmbedUrl(url) {
  if (!url) return null
  const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([^&?]+)/)
  return match ? `https://www.youtube.com/embed/${match[1]}?autoplay=1&rel=0` : url
}

const MOVIE_POSTERS = mockMovies.slice(0, 5).map((m, i) => ({
  ...m,
  backdrop: m.backdrop || `https://images.unsplash.com/photo-${['1534809027769-b00d750a6bac', '1419242902214-272b3f66ee7a', '1451187580459-43490279c0fa', '1557804506-669a67965ba0', '1569701813229-33284b643e3c'][i]}?w=1920&h=1080&fit=crop`,
}))

export default function HomePage() {
  const navigate = useNavigate()
  const [heroIndex, setHeroIndex] = useState(0)
  const [nowShowing, setNowShowing] = useState([])
  const [upcoming, setUpcoming] = useState([])
  const [promotions, setPromotions] = useState([])
  const [theaters, setTheaters] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedCity, setSelectedCity] = useState('TP. Hồ Chí Minh')
  const [quickBooking, setQuickBooking] = useState({ movie: '', theater: '', date: '' })
  const [showHeroTrailer, setShowHeroTrailer] = useState(false)

  useEffect(() => {
    const timer = setInterval(() => {
      setHeroIndex(prev => (prev + 1) % MOVIE_POSTERS.length)
    }, 6000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [moviesRes, promRes, theaterRes] = await Promise.allSettled([
          movieService.getMovies({ limit: 8, status: 'now_showing' }),
          promotionService.getActivePromotions(),
          theaterService.getTheaters({ limit: 5 }),
        ])
        if (moviesRes.status === 'fulfilled') {
          const all = moviesRes.value?.data?.data?.movies || mockMovies.filter(m => m.status === 'now_showing')
          setNowShowing(all.slice(0, 8))
        } else {
          setNowShowing(mockMovies.filter(m => m.status === 'now_showing').slice(0, 8))
        }
        if (promRes.status === 'fulfilled') {
          setPromotions(promRes.value?.data?.data?.promotions?.slice(0, 4) || mockPromotions.slice(0, 4))
        } else {
          setPromotions(mockPromotions.slice(0, 4))
        }
        if (theaterRes.status === 'fulfilled') {
          setTheaters(theaterRes.value?.data?.data?.theaters || mockTheaters)
        } else {
          setTheaters(mockTheaters)
        }
      } catch {
        setNowShowing(mockMovies.filter(m => m.status === 'now_showing').slice(0, 8))
        setPromotions(mockPromotions.slice(0, 4))
        setTheaters(mockTheaters)
      }
      setLoading(false)
    }
    fetchData()
  }, [])

  const cities = [...new Set(mockTheaters.map(t => t.city))]

  const handleQuickBook = (e) => {
    e.preventDefault()
    const params = new URLSearchParams()
    if (quickBooking.movie) params.set('movie', quickBooking.movie)
    if (quickBooking.theater) params.set('theater', quickBooking.theater)
    if (quickBooking.date) params.set('date', quickBooking.date)
    navigate(`/showtimes?${params.toString()}`)
  }

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative h-[85vh] min-h-[600px] overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={heroIndex}
            initial={{ opacity: 0, scale: 1.1 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.8 }}
            className="absolute inset-0"
          >
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url(${MOVIE_POSTERS[heroIndex]?.backdrop})` }}
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/60 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-cinema-darker via-transparent to-black/30" />
          </motion.div>
        </AnimatePresence>

        <div className="relative z-10 container mx-auto px-4 h-full flex items-center">
          <div className="max-w-2xl">
            <AnimatePresence mode="wait">
              <motion.div
                key={heroIndex}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5 }}
              >
                <div className="flex items-center gap-3 mb-4">
                  <span className="badge badge-red">Phim Hot</span>
                  <span className="flex items-center gap-1 text-yellow-400 text-sm font-medium">
                    <Star className="w-4 h-4 fill-yellow-400" />
                    {MOVIE_POSTERS[heroIndex]?.rating?.toFixed(1)}
                  </span>
                  <span className="tag">{MOVIE_POSTERS[heroIndex]?.genres?.[0]}</span>
                </div>

                <h1 className="text-4xl md:text-6xl font-extrabold text-white mb-4 leading-tight">
                  {MOVIE_POSTERS[heroIndex]?.title}
                </h1>

                <p className="text-white/70 text-base md:text-lg mb-6 line-clamp-3">
                  {MOVIE_POSTERS[heroIndex]?.description}
                </p>

                <div className="flex items-center gap-6 mb-8 text-sm text-white/60">
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-4 h-4" />
                    {new Date(MOVIE_POSTERS[heroIndex]?.releaseDate).toLocaleDateString('vi-VN')}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Film className="w-4 h-4" />
                    {MOVIE_POSTERS[heroIndex]?.duration} phút
                  </span>
                </div>

                <div className="flex flex-wrap gap-3">
                  <Link
                    to={`/showtimes?movie=${MOVIE_POSTERS[heroIndex]?._id}`}
                    className="btn-primary flex items-center gap-2 text-lg px-8 py-3"
                  >
                    <Ticket className="w-5 h-5" />
                    Đặt vé ngay
                  </Link>
                  <button
                    onClick={() => setShowHeroTrailer(true)}
                    className="btn-secondary flex items-center gap-2 text-lg px-8 py-3"
                  >
                    <Play className="w-5 h-5" />
                    Xem trailer
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        <button
          onClick={() => setHeroIndex(prev => (prev - 1 + MOVIE_POSTERS.length) % MOVIE_POSTERS.length)}
          className="absolute left-4 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-black/40 backdrop-blur-sm border border-white/10 flex items-center justify-center text-white/70 hover:text-white hover:bg-black/60 transition-all"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <button
          onClick={() => setHeroIndex(prev => (prev + 1) % MOVIE_POSTERS.length)}
          className="absolute right-4 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-black/40 backdrop-blur-sm border border-white/10 flex items-center justify-center text-white/70 hover:text-white hover:bg-black/60 transition-all"
        >
          <ChevronRight className="w-6 h-6" />
        </button>

        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex gap-2">
          {MOVIE_POSTERS.map((_, i) => (
            <button
              key={i}
              onClick={() => setHeroIndex(i)}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i === heroIndex ? 'w-8 bg-cinema-red' : 'w-1.5 bg-white/30 hover:bg-white/50'
              }`}
            />
          ))}
        </div>
      </section>

      {/* Quick Booking Section */}
      <section className="relative z-20 -mt-12">
        <div className="container mx-auto px-4">
          <div className="glass-dark rounded-2xl p-6">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <Ticket className="w-5 h-5 text-cinema-red" />
              Đặt vé nhanh
            </h3>
            <form onSubmit={handleQuickBook} className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <select
                value={quickBooking.movie}
                onChange={(e) => setQuickBooking({ ...quickBooking, movie: e.target.value })}
                className="input-field"
              >
                <option value="">Chọn phim</option>
                {nowShowing.map(m => (
                  <option key={m._id} value={m._id}>{m.title}</option>
                ))}
              </select>
              <select
                value={quickBooking.theater}
                onChange={(e) => setQuickBooking({ ...quickBooking, theater: e.target.value })}
                className="input-field"
              >
                <option value="">Chọn rạp</option>
                {theaters.map(t => (
                  <option key={t._id} value={t._id}>{t.name}</option>
                ))}
              </select>
              <input
                type="date"
                value={quickBooking.date}
                onChange={(e) => setQuickBooking({ ...quickBooking, date: e.target.value })}
                className="input-field"
              />
              <button type="submit" className="btn-primary">
                Tìm kiếm
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Now Showing */}
      <section className="container mx-auto px-4 mt-16">
        <div className="flex items-center justify-between mb-6">
          <h2 className="section-title">Phim đang chiếu</h2>
          <Link to="/movies" className="flex items-center gap-1 text-sm text-white/60 hover:text-cinema-red transition-colors">
            Xem tất cả <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-6">
          {loading ? (
            Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="aspect-[2/3] rounded-xl skeleton" />
                <div className="mt-3 h-4 rounded skeleton w-3/4" />
              </div>
            ))
          ) : (
            nowShowing.map((movie, i) => (
              <MovieCard key={movie._id} movie={movie} index={i} />
            ))
          )}
        </div>
      </section>

      {/* Promotions */}
      <section className="container mx-auto px-4 mt-16">
        <div className="flex items-center justify-between mb-6">
          <h2 className="section-title">
            <Gift className="w-7 h-7 text-accent-500" />
            Khuyến mãi
          </h2>
          <Link to="/promotions" className="flex items-center gap-1 text-sm text-white/60 hover:text-cinema-red transition-colors">
            Xem tất cả <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {promotions.slice(0, 4).map((promo, i) => (
            <motion.div
              key={promo._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="card group cursor-pointer"
            >
              <div className="relative h-36 overflow-hidden">
                <img
                  src={promo.image}
                  alt={promo.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  onError={(e) => {
                    e.target.src = `https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=800&h=400&fit=crop`
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                <div className="absolute top-3 left-3">
                  <span className="badge badge-gold">{promo.code}</span>
                </div>
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-white text-sm mb-1">{promo.title}</h3>
                <p className="text-xs text-white/50 line-clamp-2">{promo.description}</p>
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-accent-500 font-bold text-sm">
                    Giảm {promo.discountType === 'percent' ? `${promo.discount}%` : `${promo.discount.toLocaleString('vi-VN')}đ`}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Cinemas by City */}
      <section className="container mx-auto px-4 mt-16">
        <h2 className="section-title flex items-center gap-3">
          <MapPin className="w-7 h-7 text-cinema-red" />
          Hệ thống rạp chiếu phim
        </h2>
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2 scrollbar-hide">
          {cities.map(city => (
            <button
              key={city}
              onClick={() => setSelectedCity(city)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                selectedCity === city
                  ? 'bg-cinema-red text-white'
                  : 'bg-primary-800/50 text-white/60 hover:text-white hover:bg-primary-800'
              }`}
            >
              {city}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {mockTheaters.filter(t => t.city === selectedCity).map((theater, i) => (
            <motion.div
              key={theater._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="card p-0 overflow-hidden group"
            >
              <div className="relative h-40 overflow-hidden">
                <img
                  src={theater.image}
                  alt={theater.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  onError={(e) => {
                    e.target.src = `https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=800&h=400&fit=crop`
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                <div className="absolute bottom-3 left-4 right-4">
                  <h3 className="font-bold text-white text-lg">{theater.name}</h3>
                  <p className="text-xs text-white/60">{theater.address}</p>
                </div>
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-white/60">{theater.rooms?.length} phòng chiếu</span>
                  <Link
                    to={`/showtimes?theater=${theater._id}`}
                    className="text-cinema-red hover:underline text-sm font-medium"
                  >
                    Xem lịch chiếu
                  </Link>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Coming Soon */}
      <section className="container mx-auto px-4 mt-16 mb-8">
        <h2 className="section-title">Phim sắp chiếu</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
          {mockMovies.filter(m => m.status === 'coming_soon').slice(0, 5).map((movie, i) => (
            <MovieCard key={movie._id} movie={movie} index={i} />
          ))}
        </div>
      </section>

      {/* Hero Trailer Modal */}
      {showHeroTrailer && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 backdrop-blur-sm"
          onClick={(e) => { if (e.target === e.currentTarget) setShowHeroTrailer(false) }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="relative w-full max-w-4xl mx-4"
          >
            <button
              onClick={() => setShowHeroTrailer(false)}
              className="absolute -top-10 right-0 text-white/60 hover:text-white transition-colors flex items-center gap-1 text-sm"
            >
              ✕ Đóng
            </button>
            <div className="aspect-video bg-black rounded-2xl overflow-hidden shadow-2xl border border-white/10">
              {MOVIE_POSTERS[heroIndex]?.trailer ? (
                <iframe
                  src={getYouTubeEmbedUrl(MOVIE_POSTERS[heroIndex].trailer)}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  title={`${MOVIE_POSTERS[heroIndex]?.title} - Trailer`}
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-white/40">
                  <Play className="w-16 h-16 opacity-30" />
                  <p>Trailer không có sẵn</p>
                </div>
              )}
            </div>
            <div className="mt-3 flex items-center justify-between px-1">
              <p className="text-white font-semibold">{MOVIE_POSTERS[heroIndex]?.title}</p>
              <Link
                to={`/movies/${MOVIE_POSTERS[heroIndex]?.slug}`}
                className="text-cinema-red hover:underline text-sm flex items-center gap-1"
                onClick={() => setShowHeroTrailer(false)}
              >
                Chi tiết phim <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}
