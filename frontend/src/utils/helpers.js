export const formatPrice = (price) => {
  return new Intl.NumberFormat('vi-VN').format(price) + 'đ'
}

export const formatDate = (date) => {
  return new Date(date).toLocaleDateString('vi-VN', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

export const formatShortDate = (date) => {
  return new Date(date).toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

export const formatDateTime = (date) => {
  return new Date(date).toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export const getAgeRatingLabel = (rating) => {
  const labels = {
    'P': { text: 'P', color: 'bg-green-500', desc: 'Mọi lứa tuổi' },
    'K': { text: 'K', color: 'bg-green-500', desc: 'Khuyến khích phụ huynh' },
    '13': { text: '13+', color: 'bg-accent-500', desc: 'Từ 13 tuổi trở lên' },
    '16': { text: '16+', color: 'bg-orange-500', desc: 'Từ 16 tuổi trở lên' },
    '18': { text: '18+', color: 'bg-cinema-red', desc: 'Từ 18 tuổi trở lên' },
    'C': { text: 'C', color: 'bg-gray-800', desc: 'Cấm phát hành' },
  }
  return labels[rating] || labels['P']
}

export const getStatusLabel = (status) => {
  const labels = {
    'now_showing': { text: 'Đang chiếu', color: 'bg-cinema-red' },
    'coming_soon': { text: 'Sắp chiếu', color: 'bg-accent-500' },
    'ended': { text: 'Đã kết thúc', color: 'bg-primary-600' },
  }
  return labels[status] || labels['now_showing']
}

export const generateSeats = (rows = 10, seatsPerRow = 10) => {
  const seats = []
  const rowLabels = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')

  for (let r = 0; r < rows; r++) {
    for (let s = 1; s <= seatsPerRow; s++) {
      seats.push({
        row: rowLabels[r],
        seat: s,
        type: 'standard',
      })
    }
  }
  return seats
}

export const generateVipSeats = (rows = 2, seatsPerRow = 6) => {
  const seats = []
  const rowLabels = 'AB'.split('')
  for (let r = 0; r < rows; r++) {
    for (let s = 1; s <= seatsPerRow; s++) {
      seats.push({
        row: rowLabels[r],
        seat: s,
        type: 'vip',
      })
    }
  }
  return seats
}

export const debounce = (fn, delay = 300) => {
  let timeoutId
  return (...args) => {
    clearTimeout(timeoutId)
    timeoutId = setTimeout(() => fn(...args), delay)
  }
}

export const getBookingStatusColor = (status) => {
  const colors = {
    confirmed: 'text-green-400 bg-green-500/10',
    pending: 'text-yellow-400 bg-yellow-500/10',
    cancelled: 'text-red-400 bg-red-500/10',
    completed: 'text-blue-400 bg-blue-500/10',
  }
  return colors[status] || colors.pending
}

export const getPaymentStatusColor = (status) => {
  const colors = {
    paid: 'text-green-400 bg-green-500/10',
    pending: 'text-yellow-400 bg-yellow-500/10',
    cancelled: 'text-red-400 bg-red-500/10',
    refunded: 'text-gray-400 bg-gray-500/10',
  }
  return colors[status] || colors.pending
}
