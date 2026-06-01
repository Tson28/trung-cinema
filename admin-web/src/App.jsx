import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { useAuthStore } from './lib/auth'
import AdminLayout from './components/AdminLayout'
import LoginPage from './pages/LoginPage'
import DashboardPage from './pages/DashboardPage'
import MoviesPage from './pages/MoviesPage'
import MovieFormPage from './pages/MovieFormPage'
import TheatersPage from './pages/TheatersPage'
import TheaterFormPage from './pages/TheaterFormPage'
import ShowtimesPage from './pages/ShowtimesPage'
import ShowtimeFormPage from './pages/ShowtimeFormPage'
import BookingsPage from './pages/BookingsPage'
import UsersPage from './pages/UsersPage'
import PromotionsPage from './pages/PromotionsPage'
import PromotionFormPage from './pages/PromotionFormPage'

function RequireAuth({ children }) {
  const { isAuthenticated } = useAuthStore()
  if (!isAuthenticated) return <Navigate to="/login" replace />
  return children
}

export default function App() {
  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: { background: '#1f2937', color: '#fff', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' },
        }}
      />
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/"
          element={
            <RequireAuth>
              <AdminLayout />
            </RequireAuth>
          }
        >
          <Route index element={<DashboardPage />} />
          <Route path="movies" element={<MoviesPage />} />
          <Route path="movies/new" element={<MovieFormPage />} />
          <Route path="movies/:id/edit" element={<MovieFormPage />} />
          <Route path="theaters" element={<TheatersPage />} />
          <Route path="theaters/new" element={<TheaterFormPage />} />
          <Route path="theaters/:id/edit" element={<TheaterFormPage />} />
          <Route path="showtimes" element={<ShowtimesPage />} />
          <Route path="showtimes/new" element={<ShowtimeFormPage />} />
          <Route path="showtimes/:id/edit" element={<ShowtimeFormPage />} />
          <Route path="bookings" element={<BookingsPage />} />
          <Route path="users" element={<UsersPage />} />
          <Route path="promotions" element={<PromotionsPage />} />
          <Route path="promotions/new" element={<PromotionFormPage />} />
          <Route path="promotions/:id/edit" element={<PromotionFormPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
