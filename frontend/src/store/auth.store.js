import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import authService from '../services/auth.service'
import toast from 'react-hot-toast'

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      isLoading: false,

      login: async (email, password) => {
        set({ isLoading: true })
        try {
          const res = await authService.login(email, password)
          const { user, accessToken, refreshToken } = res.data
          set({
            user,
            accessToken,
            refreshToken,
            isAuthenticated: true,
            isLoading: false,
          })
          toast.success('Đăng nhập thành công!')
          return res
        } catch (error) {
          set({ isLoading: false })
          toast.error(error.response?.data?.message || 'Đăng nhập thất bại')
          throw error
        }
      },

      register: async (data) => {
        set({ isLoading: true })
        try {
          const res = await authService.register(data)
          const { user, accessToken, refreshToken } = res.data
          set({
            user,
            accessToken,
            refreshToken,
            isAuthenticated: true,
            isLoading: false,
          })
          toast.success('Đăng ký thành công!')
          return res
        } catch (error) {
          set({ isLoading: false })
          toast.error(error.response?.data?.message || 'Đăng ký thất bại')
          throw error
        }
      },

      logout: () => {
        try {
          authService.logout()
        } catch (e) {
          // ignore
        }
        set({
          user: null,
          accessToken: null,
          refreshToken: null,
          isAuthenticated: false,
        })
      },

      updateUser: (userData) => {
        set({ user: { ...get().user, ...userData } })
      },

      getAccessToken: () => get().accessToken,

      getRole: () => get().user?.role,

      isAdmin: () => get().user?.role === 'admin',

      refreshAccessToken: async () => {
        try {
          const res = await authService.refreshToken(get().refreshToken)
          const { accessToken, refreshToken } = res.data
          set({ accessToken, refreshToken })
          return accessToken
        } catch (error) {
          get().logout()
          throw error
        }
      },
    }),
    {
      name: 'trung-cinema-auth',
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
)
