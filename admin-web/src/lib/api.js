import axios from 'axios'

const BASE_URL = '/api'

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
})

// Request interceptor - always attach fresh token
api.interceptors.request.use((config) => {
  const raw = localStorage.getItem('trung-cinema-admin-auth')
  if (raw) {
    try {
      const parsed = JSON.parse(raw)
      const token = parsed?.accessToken
      if (token) {
        config.headers.Authorization = `Bearer ${token}`
      }
    } catch {}
  }
  return config
}, (err) => Promise.reject(err))

// Response interceptor - auto-refresh on 401
api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true
      try {
        const raw = localStorage.getItem('trung-cinema-admin-auth')
        if (raw) {
          const parsed = JSON.parse(raw)
          const refreshToken = parsed?.refreshToken
          if (refreshToken) {
            const res = await axios.post(`${BASE_URL}/auth/refresh`, { refreshToken })
            const { accessToken, refreshToken: newRT } = res.data.data || {}
            if (accessToken) {
              const newAuth = { ...parsed, accessToken, refreshToken: newRT }
              localStorage.setItem('trung-cinema-admin-auth', JSON.stringify(newAuth))
              original.headers.Authorization = `Bearer ${accessToken}`
              return api(original)
            }
          }
        }
      } catch {}
      localStorage.removeItem('trung-cinema-admin-auth')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default api
