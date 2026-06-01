import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Search, Filter, Grid, List, SlidersHorizontal } from 'lucide-react'
import MovieCard from '../components/MovieCard'
import movieService from '../services/movie.service'
import { mockMovies } from '../mock/data'

const GENRES = ['Tất cả', 'Hành Động', 'Khoa Học Viễn Tưởng', 'Phiêu Lưu', 'Anime', 'Tình Cảm', 'Drama', 'Hài Hước', 'Hoạt Hình', 'Gia Đình', 'Tội Phạm', 'Thriller', 'Kinh Dị', 'Lịch Sử']

export default function MoviesPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [movies, setMovies] = useState([])
  const [loading, setLoading] = useState(true)
  const [viewMode, setViewMode] = useState('grid')
  const [showFilters, setShowFilters] = useState(false)

  const searchQuery = searchParams.get('search') || ''
  const statusFilter = searchParams.get('status') || ''
  const genreFilter = searchParams.get('genre') || 'Tất cả'
  const page = parseInt(searchParams.get('page') || '1')

  useEffect(() => {
    const fetchMovies = async () => {
      setLoading(true)
      try {
        const params = { limit: 20, page }
        if (searchQuery) params.search = searchQuery
        if (statusFilter) params.status = statusFilter
        if (genreFilter && genreFilter !== 'Tất cả') params.genre = genreFilter

        const res = await movieService.getMovies(params)
        if (res.data?.data?.movies) {
          setMovies(res.data.data.movies)
        } else {
          setMovies(mockMovies)
        }
      } catch {
        let filtered = [...mockMovies]
        if (searchQuery) {
          filtered = filtered.filter(m =>
            m.title.toLowerCase().includes(searchQuery.toLowerCase())
          )
        }
        if (statusFilter) {
          filtered = filtered.filter(m => m.status === statusFilter)
        }
        if (genreFilter && genreFilter !== 'Tất cả') {
          filtered = filtered.filter(m => m.genres?.includes(genreFilter))
        }
        setMovies(filtered)
      }
      setLoading(false)
    }
    fetchMovies()
  }, [searchQuery, statusFilter, genreFilter, page])

  const updateFilter = (key, value) => {
    const newParams = new URLSearchParams(searchParams)
    if (value) {
      newParams.set(key, value)
    } else {
      newParams.delete(key)
    }
    newParams.delete('page')
    setSearchParams(newParams)
  }

  return (
    <div className="min-h-screen pt-24 pb-12">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row md:items-center gap-4 mb-8">
          <h1 className="text-3xl font-bold text-white">
            {statusFilter === 'coming_soon' ? 'Phim sắp chiếu' : 'Phim đang chiếu'}
          </h1>
          <div className="flex-1" />
          <div className="flex items-center gap-3">
            <form
              onSubmit={(e) => {
                e.preventDefault()
                const q = e.target.search.value
                updateFilter('search', q)
              }}
              className="relative"
            >
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary-400" />
              <input
                name="search"
                defaultValue={searchQuery}
                placeholder="Tìm kiếm phim..."
                className="input-field pl-10 w-64"
              />
            </form>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="p-2.5 rounded-lg bg-primary-800/50 border border-primary-600 text-white/60 hover:text-white transition-colors"
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>
          </div>
        </div>

        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="glass rounded-xl p-4 mb-6"
          >
            <div className="flex flex-wrap gap-2">
              <span className="text-sm text-white/60 self-center mr-2">Thể loại:</span>
              {GENRES.map(genre => (
                <button
                  key={genre}
                  onClick={() => updateFilter('genre', genre === 'Tất cả' ? '' : genre)}
                  className={`px-3 py-1.5 rounded-lg text-sm transition-all ${
                    (genre === 'Tất cả' && !genreFilter) || genreFilter === genre
                      ? 'bg-cinema-red text-white'
                      : 'bg-primary-800/50 text-white/60 hover:text-white'
                  }`}
                >
                  {genre}
                </button>
              ))}
            </div>
            <div className="flex gap-2 mt-3">
              {['', 'now_showing', 'coming_soon'].map(status => (
                <button
                  key={status}
                  onClick={() => updateFilter('status', status)}
                  className={`px-4 py-1.5 rounded-lg text-sm transition-all ${
                    (status === '' && !statusFilter) || statusFilter === status
                      ? 'bg-cinema-red text-white'
                      : 'bg-primary-800/50 text-white/60 hover:text-white'
                  }`}
                >
                  {status === '' ? 'Tất cả' : status === 'now_showing' ? 'Đang chiếu' : 'Sắp chiếu'}
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-6">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="aspect-[2/3] rounded-xl skeleton" />
                <div className="mt-3 h-4 rounded skeleton w-3/4" />
              </div>
            ))}
          </div>
        ) : movies.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-6">
            {movies.map((movie, i) => (
              <MovieCard key={movie._id} movie={movie} index={i} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🎬</div>
            <h3 className="text-xl font-semibold text-white mb-2">Không tìm thấy phim</h3>
            <p className="text-white/50">Thử tìm kiếm với từ khóa khác</p>
          </div>
        )}
      </div>
    </div>
  )
}
