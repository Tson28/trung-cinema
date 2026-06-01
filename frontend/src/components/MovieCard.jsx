import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Star, Clock, Ticket } from 'lucide-react'
import { formatPrice, getAgeRatingLabel } from '../utils/helpers'

export default function MovieCard({ movie, index = 0 }) {
  const ageInfo = getAgeRatingLabel(movie.ageRating)

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.08 }}
      className="group"
    >
      <Link to={`/movies/${movie.slug || ''}`} className="block">
        <div className="relative aspect-[2/3] rounded-xl overflow-hidden shadow-card group-hover:shadow-card-hover transition-all duration-300">
          <img
            src={movie.poster}
            alt={movie.title}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
            onError={(e) => {
              e.target.src = `https://placehold.co/400x600/111827/dc2626?text=${encodeURIComponent(movie.title)}`
            }}
          />

          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

          <div className="absolute top-3 left-3 flex flex-col gap-1.5">
            {movie.status === 'coming_soon' && (
              <span className="badge badge-gold text-[10px]">Sắp chiếu</span>
            )}
            <span className={`badge ${ageInfo.color} text-[10px]`}>{ageInfo.text}</span>
          </div>

          {movie.rating > 0 && (
            <div className="absolute top-3 right-3 flex items-center gap-1 bg-black/60 backdrop-blur-sm rounded-full px-2 py-1">
              <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
              <span className="text-xs font-bold text-yellow-400">{movie.rating.toFixed(1)}</span>
            </div>
          )}

          <div className="absolute bottom-0 left-0 right-0 p-4 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="w-3.5 h-3.5 text-white/60" />
              <span className="text-xs text-white/60">{movie.duration} phút</span>
            </div>
          </div>
        </div>

        <div className="mt-3">
          <h3 className="font-semibold text-white group-hover:text-cinema-red transition-colors line-clamp-1 text-sm md:text-base">
            {movie.title}
          </h3>
          <div className="flex items-center gap-2 mt-1 overflow-hidden">
            {movie.genres?.slice(0, 2).map((genre, i) => (
              <span key={i} className="tag text-[10px]">{genre}</span>
            ))}
          </div>
        </div>
      </Link>

      <Link
        to={`/movies/${movie.slug || ''}`}
        className="btn-primary w-full text-center text-sm py-2.5 flex items-center justify-center gap-2 mt-2"
      >
        <Ticket className="w-4 h-4" />
        Đặt vé ngay
      </Link>
    </motion.div>
  )
}
