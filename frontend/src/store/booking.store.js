import { create } from 'zustand'

export const useBookingStore = create((set, get) => ({
  selectedMovie: null,
  selectedTheater: null,
  selectedShowtime: null,
  selectedSeats: [],
  selectedCombos: [],
  promoCode: '',
  promoDiscount: 0,

  setSelectedMovie: (movie) => set({ selectedMovie: movie }),
  setSelectedTheater: (theater) => set({ selectedTheater: theater }),
  setSelectedShowtime: (showtime) => set({ selectedShowtime: showtime }),

  addSeat: (seat) => {
    const { selectedSeats } = get()
    const exists = selectedSeats.some(s => s.row === seat.row && s.seat === seat.seat)
    if (!exists) {
      set({ selectedSeats: [...selectedSeats, seat] })
    }
  },

  removeSeat: (seat) => {
    const { selectedSeats } = get()
    set({ selectedSeats: selectedSeats.filter(s => !(s.row === seat.row && s.seat === seat.seat)) })
  },

  clearSeats: () => set({ selectedSeats: [] }),

  addCombo: (combo) => {
    const { selectedCombos } = get()
    const existing = selectedCombos.find(c => c.name === combo.name)
    if (existing) {
      set({
        selectedCombos: selectedCombos.map(c =>
          c.name === combo.name ? { ...c, quantity: c.quantity + combo.quantity } : c
        ),
      })
    } else {
      set({ selectedCombos: [...selectedCombos, combo] })
    }
  },

  removeCombo: (comboName) => {
    const { selectedCombos } = get()
    set({ selectedCombos: selectedCombos.filter(c => c.name !== comboName) })
  },

  setPromoCode: (code) => set({ promoCode: code }),
  setPromoDiscount: (discount) => set({ promoDiscount: discount }),

  getSeatTotal: () => {
    const { selectedSeats, selectedShowtime } = get()
    if (!selectedShowtime) return 0
    return selectedSeats.reduce((sum, seat) => {
      let price = selectedShowtime.price || 60000
      if (seat.type === 'vip') price = selectedShowtime.vipPrice || price * 1.5
      if (seat.type === 'couple') price = selectedShowtime.couplePrice || price * 2
      return sum + price
    }, 0)
  },

  getComboTotal: () => {
    const { selectedCombos } = get()
    return selectedCombos.reduce((sum, combo) => sum + combo.price * combo.quantity, 0)
  },

  getTotal: () => {
    const seatTotal = get().getSeatTotal()
    const comboTotal = get().getComboTotal()
    const subtotal = seatTotal + comboTotal
    const discount = get().promoDiscount
    return Math.max(0, subtotal - discount)
  },

  resetBooking: () => set({
    selectedMovie: null,
    selectedTheater: null,
    selectedShowtime: null,
    selectedSeats: [],
    selectedCombos: [],
    promoCode: '',
    promoDiscount: 0,
  }),
}))
