import { useState, useEffect, useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Calendar, MapPin, Clock, Ticket, Film } from 'lucide-react'
import showtimeService from '../services/showtime.service'
import movieService from '../services/movie.service'
import theaterService from '../services/theater.service'
import { mockShowtimes, mockMovies, mockTheaters } from '../mock/data'

// Helper: check if string looks like a valid MongoDB ObjectId
const isValidObjectId = (str) => /^[a-fA-F0-9]{24}$/.test(str)

export default function ShowtimesPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [showtimes, setShowtimes] = useState([])
  const [movies, setMovies] = useState([])
  const [theaters, setTheaters] = useState([])
  const [loading, setLoading] = useState(true)
  const [apiError, setApiError] = useState(false)

  const movieFilter = searchParams.get('movie') || ''
  const theaterFilter = searchParams.get('theater') || ''
  const dateFilter = searchParams.get('date') || new Date().toISOString().split('T')[0]

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)
      setApiError(false)
      try {
        const [stRes, movieRes, theaterRes] = await Promise.allSettled([
          showtimeService.getShowtimes({ date: dateFilter, limit: 200 }),
          movieService.getMovies({ limit: 200 }),
          theaterService.getTheaters({ limit: 100 }),
        ])

        if (stRes.status === 'fulfilled' && stRes.value?.data?.data?.showtimes) {
          setShowtimes(stRes.value.data.data.showtimes)
        } else {
          setShowtimes(mockShowtimes)
          setApiError(true)
        }

        if (movieRes.status === 'fulfilled' && movieRes.value?.data?.data?.movies) {
          setMovies(movieRes.value.data.data.movies)
        } else {
          setMovies(mockMovies)
        }

        if (theaterRes.status === 'fulfilled' && theaterRes.value?.data?.data?.theaters) {
          setTheaters(theaterRes.value.data.data.theaters)
        } else {
          setTheaters(mockTheaters)
        }
      } catch {
        setShowtimes(mockShowtimes)
        setMovies(mockMovies)
        setTheaters(mockTheaters)
        setApiError(true)
      }
      setLoading(false)
    }
    fetchData()
  }, [dateFilter])

  // Build movie -> showtimes mapping using the showtime data itself
  const groupedByMovie = useMemo(() => {
    const filtered = showtimes.filter(st => {
      // Theater filter
      if (theaterFilter) {
        const stTheaterId = st.theater?._id?.toString() || st.theater?.toString() || ''
        if (stTheaterId !== theaterFilter) return false
      }
      // Movie filter
      if (movieFilter) {
        const stMovieId = st.movie?._id?.toString() || st.movie?.toString() || ''
        if (stMovieId !== movieFilter) return false
      }
      return true
    })

    const group = {}
    for (const st of filtered) {
      // Extract movie ID and movie object from the showtime
      const movieId = st.movie?._id?.toString() || st.movie?.toString() || 'unknown'
      // Use the populated movie object if available, otherwise look it up from movies list
      const movieObj = st.movie && typeof st.movie === 'object' ? st.movie : movies.find(m => m._id?.toString() === movieId)

      if (!group[movieId]) {
        group[movieId] = { movie: movieObj, showtimes: [] }
      }
      group[movieId].showtimes.push(st)
    }
    return group
  }, [showtimes, movies, theaterFilter, movieFilter])

  // When theater changes, also fetch showtimes filtered by that theater
  useEffect(() => {
    if (!theaterFilter || apiError) return
    // Only call API if theaterFilter looks like a valid MongoDB ObjectId
    if (!isValidObjectId(theaterFilter)) return
    const fetchFilteredShowtimes = async () => {
      try {
        const res = await showtimeService.getShowtimes({ date: dateFilter, theaterId: theaterFilter, limit: 200 })
        if (res.data?.data?.showtimes?.length > 0) {
          setShowtimes(prev => {
            const existingIds = new Set(prev.map(s => s._id?.toString()))
            const newOnes = res.data.data.showtimes.filter(s => !existingIds.has(s._id?.toString()))
            return [...prev, ...newOnes]
          })
        }
      } catch { /* silently fail, we already have data */ }
    }
    fetchFilteredShowtimes()
  }, [theaterFilter, dateFilter])

  const dates = []
  for (let i = 0; i < 14; i++) {
    const d = new Date()
    d.setDate(d.getDate() + i)
    dates.push(d)
  }

  return (
    <div className="min-h-screen pt-24 pb-12">
      <div className="container mx-auto px-4">
        <h1 className="text-3xl font-bold text-white mb-6">Lịch chiếu</h1>

        <div className="glass rounded-xl p-4 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <select
              value={movieFilter}
              onChange={(e) => {
                const p = new URLSearchParams(searchParams)
                if (e.target.value) p.set('movie', e.target.value)
                else p.delete('movie')
                setSearchParams(p)
              }}
              className="input-field flex-1"
            >
              <option value="">Tất cả phim</option>
              {movies.map(m => (
                <option key={m._id} value={m._id}>{m.title}</option>
              ))}
            </select>
            <select
              value={theaterFilter}
              onChange={(e) => {
                const p = new URLSearchParams(searchParams)
                if (e.target.value) p.set('theater', e.target.value)
                else p.delete('theater')
                setSearchParams(p)
              }}
              className="input-field flex-1"
            >
              <option value="">Tất cả rạp</option>
              {theaters.map(t => (
                <option key={t._id} value={t._id}>{t.name}</option>
              ))}
            </select>
          </div>

          <div className="flex gap-2 mt-4 overflow-x-auto pb-2">
            {dates.slice(0, 14).map((d, i) => {
              const dateStr = d.toISOString().split('T')[0]
              return (
                <button
                  key={i}
                  onClick={() => {
                    const p = new URLSearchParams(searchParams)
                    p.set('date', dateStr)
                    setSearchParams(p)
                  }}
                  className={`flex-shrink-0 px-3 py-2 rounded-lg text-center transition-all ${
                    dateFilter === dateStr
                      ? 'bg-cinema-red text-white'
                      : 'bg-primary-800/50 text-white/60 hover:text-white'
                  }`}
                >
                  <div className="text-[10px] font-medium uppercase">{d.toLocaleDateString('vi-VN', { weekday: 'short' })}</div>
                  <div className="text-lg font-bold">{d.getDate()}</div>
                </button>
              )
            })}
          </div>
        </div>

        {loading ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="glass rounded-xl p-6 animate-pulse">
                <div className="flex gap-4">
                  <div className="w-16 h-24 skeleton rounded-lg" />
                  <div className="flex-1">
                    <div className="h-5 skeleton w-48 mb-2" />
                    <div className="h-3 skeleton w-32 mb-4" />
                    <div className="flex gap-2">
                      <div className="h-8 skeleton w-20 rounded-lg" />
                      <div className="h-8 skeleton w-20 rounded-lg" />
                      <div className="h-8 skeleton w-20 rounded-lg" />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : Object.keys(groupedByMovie).length > 0 ? (
          <div className="space-y-4">
            {Object.values(groupedByMovie).map(({ movie, showtimes: sts }, idx) => (
              <motion.div
                key={movie?._id || movie}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="glass rounded-xl overflow-hidden"
              >
                <div className="flex gap-4 p-4">
                  <Link to={`/movies/${movie?.slug}`} className="flex-shrink-0">
                    <img
                      src={movie?.poster || 'https://placehold.co/80x120/111827/dc2626?text=Phim'}
                      alt={movie?.title}
                      className="w-16 md:w-20 rounded-lg object-cover h-24 md:h-28"
                      onError={(e) => {
                        e.target.src = 'https://placehold.co/80x120/111827/dc2626?text=Phim'
                      }}
                    />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <Link to={`/movies/${movie?.slug}`} className="font-semibold text-white hover:text-cinema-red transition-colors block truncate">
                      {movie?.title || 'Phim'}
                    </Link>
                    <p className="text-xs text-white/40 mt-0.5">{movie?.genres?.join(', ')} • {movie?.duration} phút</p>
                    <div className="mt-3">
                      {sts.map(st => (
                        <div key={st._id} className="flex flex-wrap gap-2 mt-2">
                          {sts.filter(s => s.theater?._id === st.theater?._id).length > 0 && (
                            <div className="w-full">
                              <p className="text-xs text-white/50 mb-1 flex items-center gap-1">
                                <MapPin className="w-3 h-3" /> {st.theater?.name || 'Trung Cinema'}
                              </p>
                              <div className="flex flex-wrap gap-2">
                                {sts.filter(s => s.theater?._id === st.theater?._id).map(s => (
                                  <Link
                                    key={s._id}
                                    to={`/seat-selection/${s._id}`}
                                    className="inline-flex items-center gap-2 px-3 py-1.5 bg-primary-700/50 hover:bg-cinema-red rounded-lg text-sm transition-colors"
                                  >
                                    <Clock className="w-3 h-3" />
                                    <span className="font-medium">{s.startTime}</span>
                                    <span className="text-white/50 text-xs">- {s.roomName}</span>
                                    <span className="text-accent-400 font-bold text-xs">{(s.price || 60000).toLocaleString('vi-VN')}đ</span>
                                  </Link>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🎬</div>
            <h3 className="text-xl font-semibold text-white mb-2">Không có lịch chiếu</h3>
            <p className="text-white/50">Thử chọn ngày hoặc bộ lọc khác</p>
          </div>
        )}
      </div>
    </div>
  )
}
