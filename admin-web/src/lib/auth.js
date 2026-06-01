import { create } from 'zustand'
import { authService } from '../lib/services'

export const useAuthStore = create((set, get) => ({
  user: null,
  accessToken: null,
  refreshToken: null,
  isAuthenticated: false,
  isLoading: false,

  login: async (email, password) => {
    set({ isLoading: true })
    try {
      const res = await authService.login(email, password)
      const { user, accessToken, refreshToken } = res.data.data || res.data
      const authData = { user, accessToken, refreshToken }
      localStorage.setItem('trung-cinema-admin-auth', JSON.stringify(authData))
      set({ user, accessToken, refreshToken, isAuthenticated: true, isLoading: false })
      return user
    } catch (error) {
      set({ isLoading: false })
      throw error
    }
  },

  logout: () => {
    try { authService.logout() } catch {}
    localStorage.removeItem('trung-cinema-admin-auth')
    set({ user: null, accessToken: null, refreshToken: null, isAuthenticated: false })
  },

  getRole: () => get().user?.role,
  isAdmin: () => get().user?.role === 'admin',
}))
