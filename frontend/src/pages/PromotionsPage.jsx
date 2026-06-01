import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Gift, Ticket, Percent, Clock } from 'lucide-react'
import promotionService from '../services/promotion.service'
import { mockPromotions } from '../mock/data'

export default function PromotionsPage() {
  const [promotions, setPromotions] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await promotionService.getActivePromotions()
        if (res.data?.data) setPromotions(res.data.data)
        else setPromotions(mockPromotions)
      } catch {
        setPromotions(mockPromotions)
      }
      setLoading(false)
    }
    fetch()
  }, [])

  return (
    <div className="min-h-screen pt-24 pb-12">
      <div className="container mx-auto px-4">
        <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
          <Gift className="w-8 h-8 text-accent-500" />
          Khuyến mãi
        </h1>
        <p className="text-white/50 mb-8">Những ưu đãi hấp dẫn dành cho bạn</p>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="glass rounded-xl h-64 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {promotions.map((promo, i) => (
              <motion.div
                key={promo._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                className="card overflow-hidden group"
              >
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={promo.image}
                    alt={promo.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    onError={(e) => {
                      e.target.src = 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=800&h=400&fit=crop'
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  <div className="absolute top-4 left-4">
                    <span className="badge badge-gold text-sm font-bold px-4 py-1">{promo.code}</span>
                  </div>
                  <div className="absolute top-4 right-4">
                    <span className="bg-black/60 backdrop-blur-sm rounded-lg px-3 py-1 text-accent-400 font-bold text-sm">
                      {promo.discountType === 'percent' ? `-${promo.discount}%` : `-${promo.discount.toLocaleString('vi-VN')}đ`}
                    </span>
                  </div>
                </div>
                <div className="p-5">
                  <h3 className="font-bold text-white text-lg mb-2">{promo.title}</h3>
                  <p className="text-white/50 text-sm mb-4 line-clamp-2">{promo.description}</p>
                  <div className="flex items-center justify-between text-xs text-white/40">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      Hết hạn: {new Date(promo.endDate).toLocaleDateString('vi-VN')}
                    </span>
                    {promo.minOrderValue > 0 && (
                      <span className="flex items-center gap-1">
                        <Ticket className="w-3 h-3" />
                        Từ {promo.minOrderValue.toLocaleString('vi-VN')}đ
                      </span>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
