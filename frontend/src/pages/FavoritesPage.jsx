import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Heart, Trash2 } from 'lucide-react'
import authService from '../services/auth.service'
import MovieCard from '../components/MovieCard'
import toast from 'react-hot-toast'

export default function FavoritesPage() {
  const [movies, setMovies] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchFavorites = async () => {
    try {
      const res = await authService.getFavorites()
      if (res.data?.data) setMovies(res.data.data)
    } catch {
      // ignore
    }
    setLoading(false)
  }

  useEffect(() => { fetchFavorites() }, [])

  const handleRemove = async (movieId) => {
    try {
      await authService.removeFavorite(movieId)
      setMovies(prev => prev.filter(m => m._id !== movieId))
      toast.success('Đã xóa khỏi danh sách yêu thích')
    } catch {
      toast.error('Có lỗi xảy ra')
    }
  }

  return (
    <div className="min-h-screen pt-24 pb-12">
      <div className="container mx-auto px-4">
        <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
          <Heart className="w-8 h-8 text-cinema-red" />
          Phim yêu thích
        </h1>
        <p className="text-white/50 mb-8">{movies.length} phim đã lưu</p>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="aspect-[2/3] rounded-xl skeleton" />
              </div>
            ))}
          </div>
        ) : movies.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
            {movies.map((movie, i) => (
              <motion.div
                key={movie._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="relative group"
              >
                <MovieCard movie={movie} index={i} />
                <button
                  onClick={() => handleRemove(movie._id)}
                  className="absolute top-3 right-3 z-10 w-8 h-8 bg-red-500/80 hover:bg-red-600 rounded-full flex items-center justify-center text-white shadow-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <Heart className="w-20 h-20 text-white/10 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">Chưa có phim yêu thích</h3>
            <p className="text-white/50 mb-6">Thêm phim vào danh sách yêu thích để xem lại sau</p>
            <Link to="/movies" className="btn-primary">Khám phá phim</Link>
          </div>
        )}
      </div>
    </div>
  )
}
