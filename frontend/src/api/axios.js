import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api'
const STORAGE_KEY = 'trung-cinema-auth'

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

const getAuthFromStorage = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { accessToken: null, refreshToken: null }
    const parsed = JSON.parse(raw)
    const state = parsed.state || parsed
    return {
      accessToken: state.accessToken || null,
      refreshToken: state.refreshToken || null,
      user: state.user || null,
    }
  } catch {
    return { accessToken: null, refreshToken: null, user: null }
  }
}

// Always attach token fresh from storage on every request
api.interceptors.request.use(
  (config) => {
    const { accessToken } = getAuthFromStorage()
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true
      try {
        const { refreshToken } = getAuthFromStorage()
        if (refreshToken) {
          const res = await axios.post(`${BASE_URL}/auth/refresh`, { refreshToken })
          const { accessToken, refreshToken: newRefreshToken } = res.data.data

          try {
            const raw = localStorage.getItem(STORAGE_KEY)
            if (raw) {
              const parsed = JSON.parse(raw)
              const state = parsed.state || parsed
              localStorage.setItem(STORAGE_KEY, JSON.stringify({
                state: { ...state, accessToken, refreshToken: newRefreshToken },
              }))
            }
          } catch { /* ignore */ }

          originalRequest.headers.Authorization = `Bearer ${accessToken}`
          return api(originalRequest)
        }
      } catch (refreshError) {
        try {
          localStorage.removeItem(STORAGE_KEY)
        } catch { /* ignore */ }
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  }
)

export default api
