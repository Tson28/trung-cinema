import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Star, Clock, Calendar, Play, Heart, Share2, Ticket, ChevronRight, Globe, User, X } from 'lucide-react'
import { formatShortDate, getAgeRatingLabel, getStatusLabel } from '../utils/helpers'
import { mockMovies, mockShowtimes } from '../mock/data'
import movieService from '../services/movie.service'
import showtimeService from '../services/showtime.service'
import authService from '../services/auth.service'
import { useAuthStore } from '../store/auth.store'
import toast from 'react-hot-toast'

function getYouTubeEmbedUrl(url) {
  if (!url) return null
  const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([^&?]+)/)
  return match ? `https://www.youtube.com/embed/${match[1]}?autoplay=1&rel=0` : url
}

export default function MovieDetailPage() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const { user, isAuthenticated } = useAuthStore()
  const [movie, setMovie] = useState(null)
  const [showtimes, setShowtimes] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('description')
  const [selectedDate, setSelectedDate] = useState('')
  const [isFavorite, setIsFavorite] = useState(false)
  const [showTrailer, setShowTrailer] = useState(false)

  useEffect(() => {
    if (!slug || slug === 'undefined' || slug === 'null') {
      navigate('/movies')
      return
    }
    setLoading(true)
    setMovie(null)
    setShowtimes([])

    const fetchMovie = async () => {
      try {
        const res = await movieService.getMovieBySlug(slug)
        if (res.data?.data) {
          setMovie(res.data.data)
        } else {
          const found = mockMovies.find(m => m.slug === slug)
          if (found) {
            setMovie(found)
          } else {
            navigate('/movies')
            return
          }
        }
      } catch {
        const found = mockMovies.find(m => m.slug === slug)
        if (found) {
          setMovie(found)
        } else {
          navigate('/movies')
          return
        }
      }
      setLoading(false)
    }

    fetchMovie()
  }, [slug, navigate])

  // Fetch real showtimes for the movie when movie is loaded
  useEffect(() => {
    if (!movie?._id) return

    const fetchShowtimes = async () => {
      try {
        const res = await showtimeService.getByMovie(movie._id, { date: selectedDate })
        if (res.data?.data && res.data.data.length > 0) {
          setShowtimes(res.data.data)
        } else {
          setShowtimes(mockShowtimes.filter(s => s.movie?._id === movie._id || s.movie === movie._id))
        }
      } catch {
        const filtered = mockShowtimes.filter(s => s.movie?._id === movie._id || s.movie === movie._id)
        setShowtimes(filtered.length > 0 ? filtered : mockShowtimes.slice(0, 3))
      }
    }
    fetchShowtimes()
  }, [movie, selectedDate])

  useEffect(() => {
    if (user?.favorites && movie) {
      setIsFavorite(user.favorites.includes(movie._id))
    }
  }, [user, movie])

  const handleFavorite = async () => {
    if (!isAuthenticated) {
      toast.error('Vui lòng đăng nhập để thêm phim yêu thích')
      navigate('/login')
      return
    }
    try {
      if (isFavorite) {
        await authService.removeFavorite(movie._id)
      } else {
        await authService.addFavorite(movie._id)
      }
      setIsFavorite(!isFavorite)
      toast.success(isFavorite ? 'Đã xóa khỏi yêu thích' : 'Đã thêm vào yêu thích')
    } catch {
      toast.error('Có lỗi xảy ra')
    }
  }

  const handleBookNow = (showtime) => {
    navigate(`/seat-selection/${showtime._id}`)
  }

  if (loading) {
    return (
      <div className="min-h-screen pt-20">
        <div className="h-96 skeleton" />
        <div className="container mx-auto px-4 py-8">
          <div className="h-8 w-64 skeleton mb-4" />
          <div className="h-4 w-96 skeleton mb-2" />
          <div className="h-4 w-80 skeleton" />
        </div>
      </div>
    )
  }

  if (!movie) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-white mb-4">Không tìm thấy phim</h2>
          <Link to="/movies" className="btn-primary">Quay lại danh sách phim</Link>
        </div>
      </div>
    )
  }

  const ageInfo = getAgeRatingLabel(movie.ageRating)
  const statusInfo = getStatusLabel(movie.status)
  const dates = []
  const today = new Date()
  for (let i = 0; i < 7; i++) {
    const d = new Date(today)
    d.setDate(d.getDate() + i)
    dates.push(d)
  }

  return (
    <div className="min-h-screen">
      {/* Backdrop Banner */}
      <div className="relative h-[60vh] min-h-[400px]">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${movie.backdrop})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-cinema-darker via-cinema-darker/60 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-cinema-darker/90 via-cinema-darker/40 to-transparent" />

        <div className="absolute bottom-0 left-0 right-0 container mx-auto px-4 pb-8">
          <div className="flex flex-col md:flex-row gap-6 items-end">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="w-48 md:w-64 flex-shrink-0"
            >
              <img
                src={movie.poster}
                alt={movie.title}
                className="w-full rounded-xl shadow-2xl"
                onError={(e) => {
                  e.target.src = `https://placehold.co/400x600/111827/dc2626?text=${encodeURIComponent(movie.title)}`
                }}
              />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="flex-1"
            >
              <div className="flex items-center gap-2 mb-2">
                <span className={`badge ${statusInfo.color}`}>{statusInfo.text}</span>
                <span className={`badge ${ageInfo.color}`}>{ageInfo.text}</span>
                <span className="flex items-center gap-1 text-yellow-400 text-sm font-medium bg-black/40 rounded-full px-2 py-0.5">
                  <Star className="w-3.5 h-3.5 fill-yellow-400" />
                  {movie.rating?.toFixed(1) || 'N/A'}
                </span>
              </div>
              <h1 className="text-3xl md:text-5xl font-extrabold text-white mb-3">{movie.title}</h1>
              <div className="flex flex-wrap items-center gap-4 text-sm text-white/60 mb-4">
                <span className="flex items-center gap-1">
                  <Clock className="w-4 h-4" /> {movie.duration} phút
                </span>
                <span className="flex items-center gap-1">
                  <Globe className="w-4 h-4" /> {movie.language}
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" /> {formatShortDate(movie.releaseDate)}
                </span>
              </div>
              <div className="flex flex-wrap gap-2 mb-4">
                {movie.genres?.map((g, i) => (
                  <span key={i} className="tag">{g}</span>
                ))}
              </div>
              <div className="flex flex-wrap gap-3">
                <button onClick={() => setShowTrailer(true)} className="btn-secondary flex items-center gap-2">
                  <Play className="w-4 h-4" /> Trailer
                </button>
                <button
                  onClick={handleFavorite}
                  className={`btn-secondary flex items-center gap-2 ${isFavorite ? '!bg-cinema-red !text-white' : ''}`}
                >
                  <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
                  {isFavorite ? 'Yêu thích' : 'Thêm vào yêu thích'}
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          <div className="flex-1">
            {/* Tabs */}
            <div className="flex border-b border-primary-700 mb-6">
              {[
                { key: 'description', label: 'Mô tả' },
                { key: 'showtimes', label: 'Lịch chiếu' },
                { key: 'cast', label: 'Diễn viên' },
              ].map(tab => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`px-6 py-3 font-medium text-sm transition-colors border-b-2 ${
                    activeTab === tab.key
                      ? 'text-cinema-red border-cinema-red'
                      : 'text-white/60 border-transparent hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {activeTab === 'description' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <p className="text-white/80 leading-relaxed mb-6">{movie.description}</p>
                <div className="grid grid-cols-2 gap-4">
                  <div className="glass rounded-lg p-4">
                    <p className="text-white/40 text-xs mb-1">Đạo diễn</p>
                    <p className="text-white font-medium flex items-center gap-2">
                      <User className="w-4 h-4 text-cinema-red" /> {movie.director || 'N/A'}
                    </p>
                  </div>
                  <div className="glass rounded-lg p-4">
                    <p className="text-white/40 text-xs mb-1">Ngày phát hành</p>
                    <p className="text-white font-medium flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-cinema-red" /> {formatShortDate(movie.releaseDate)}
                    </p>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'showtimes' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
                  {dates.map((d, i) => (
                    <button
                      key={i}
                      onClick={() => setSelectedDate(d.toISOString().split('T')[0])}
                      className={`flex-shrink-0 px-4 py-2 rounded-lg text-center transition-all ${
                        selectedDate === d.toISOString().split('T')[0]
                          ? 'bg-cinema-red text-white'
                          : 'glass text-white/60 hover:text-white'
                      }`}
                    >
                      <div className="text-xs font-medium">{d.toLocaleDateString('vi-VN', { weekday: 'short' })}</div>
                      <div className="text-lg font-bold">{d.getDate()}</div>
                    </button>
                  ))}
                </div>

                {showtimes.length > 0 ? (
                  <div className="space-y-3">
                    {showtimes.map((st) => (
                      <div key={st._id} className="glass rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex-1">
                          <p className="text-white font-semibold">{st.theater?.name || 'Trung Cinema Quận 1'}</p>
                          <p className="text-white/50 text-sm">{st.roomName} • {st.theater?.address?.split(',')[0] || 'TP. Hồ Chí Minh'}</p>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-center">
                            <p className="text-xl font-bold text-white">{st.startTime}</p>
                            <p className="text-xs text-white/40">{st.endTime}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-cinema-red font-bold">{(st.price || 60000).toLocaleString('vi-VN')}đ</p>
                            <p className="text-xs text-white/40">{st.availableSeats} ghế trống</p>
                          </div>
                          <button
                            onClick={() => handleBookNow(st)}
                            className="btn-primary text-sm py-2 px-4"
                          >
                            Đặt vé
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 glass rounded-xl">
                    <p className="text-white/50">Không có suất chiếu cho ngày này</p>
                  </div>
                )}

                <Link to={`/showtimes?movie=${movie._id}`} className="btn-outline w-full text-center mt-4 block">
                  Xem tất cả lịch chiếu <ChevronRight className="w-4 h-4 inline" />
                </Link>
              </motion.div>
            )}

            {activeTab === 'cast' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {(movie.cast || ['Robert Downey Jr.', 'Chris Evans', 'Scarlett Johansson']).map((actor, i) => (
                    <div key={i} className="glass rounded-xl p-4 flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-cinema-red/20 flex items-center justify-center">
                        <User className="w-6 h-6 text-cinema-red" />
                      </div>
                      <div>
                        <p className="text-white font-medium text-sm">{actor}</p>
                        <p className="text-white/40 text-xs">Diễn viên</p>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>

      {/* Trailer Modal */}
      {showTrailer && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 backdrop-blur-sm"
          onClick={(e) => { if (e.target === e.currentTarget) setShowTrailer(false) }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="relative w-full max-w-4xl mx-4"
          >
            <button
              onClick={() => setShowTrailer(false)}
              className="absolute -top-12 right-0 text-white/60 hover:text-white transition-colors flex items-center gap-1 text-sm"
            >
              <X className="w-4 h-4" /> Đóng
            </button>
            <div className="aspect-video bg-black rounded-2xl overflow-hidden shadow-2xl border border-white/10">
              {movie.trailer ? (
                <iframe
                  src={getYouTubeEmbedUrl(movie.trailer)}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  title={`${movie.title} - Trailer`}
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-white/40">
                  <Play className="w-16 h-16 opacity-30" />
                  <p>Trailer không có sẵn</p>
                </div>
              )}
            </div>
            <div className="mt-3 text-center">
              <p className="text-white/60 text-sm">Xem trailer: <span className="text-white font-medium">{movie.title}</span></p>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}
