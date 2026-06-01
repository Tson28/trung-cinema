# Trung Cinema - Hệ thống đặt vé xem phim Fullstack

## Giới thiệu
Hệ thống đặt vé xem phim fullstack với React + NodeJS + MongoDB - phong cách cinema cao cấp, trải nghiệm thực tế.

## Tính năng nổi bật
- Giao diện dark cinematic theme, premium
- Hero carousel với animation mượt
- Quick booking (đặt vé nhanh)
- Trang chi tiết phim với backdrop banner
- Chọn ghế trực quan (ghế thường, VIP, đôi)
- Thanh toán đa phương thức
- Quản lý tài khoản, lịch sử đặt vé
- Admin Dashboard với thống kê
- Glassmorphism, smooth transition, skeleton loading

## Công nghệ sử dụng

### Frontend
- React 18 + Vite
- TailwindCSS
- React Router v6
- Framer Motion (animation)
- Zustand (state management)
- Axios (HTTP client)
- React Hot Toast

### Backend
- NodeJS + ExpressJS
- MongoDB + Mongoose
- JWT (Authentication)
- Bcrypt (Password hashing)
- Express-validator
- Helmet + Morgan (Security & Logging)
- Nodemailer (Email)

## Cấu trúc dự án

```
cinema-booking/
├── backend/
│   ├── src/
│   │   ├── controllers/     # Logic xử lý API
│   │   ├── routes/          # Định nghĩa routes
│   │   ├── models/         # Mongoose schemas
│   │   ├── middlewares/    # Auth, Error handling
│   │   ├── validations/    # Request validation
│   │   ├── config/         # JWT config
│   │   ├── utils/          # Email utilities
│   │   ├── seed/           # Database seeder
│   │   └── index.js        # Entry point
│   ├── package.json
│   └── .env
├── frontend/
│   ├── src/
│   │   ├── api/            # Axios instance
│   │   ├── services/       # API service layer
│   │   ├── store/          # Zustand stores
│   │   ├── components/     # Reusable components
│   │   ├── pages/          # Page components
│   │   ├── layouts/        # Layout wrappers
│   │   ├── mock/           # Mock data khi không có backend
│   │   ├── utils/          # Helper functions
│   │   └── styles/         # Tailwind styles
│   ├── package.json
│   └── .env
└── README.md
```

## Hướng dẫn cài đặt

### 1. Yêu cầu
- Node.js >= 18
- MongoDB (local hoặc MongoDB Atlas)
- npm hoặc yarn

### 2. Cài đặt Backend

```bash
cd backend
npm install
```

Tạo file `.env` (hoặc dùng file có sẵn):

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/trung_cinema
JWT_ACCESS_SECRET=your_access_secret
JWT_REFRESH_SECRET=your_refresh_secret
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
```

### 3. Chạy Backend

```bash
# Development mode (với nodemon)
npm run dev

# Hoặc production
npm start
```

### 4. Seed dữ liệu mẫu

```bash
npm run seed
```

Lệnh này sẽ tạo:
- 2 tài khoản test (admin & user)
- 20 phim mẫu
- 5 rạp chiếu phim
- 100+ lịch chiếu
- 10 khuyến mãi

### 5. Cài đặt Frontend

```bash
cd frontend
npm install
```

### 6. Chạy Frontend

```bash
npm run dev
```

Frontend sẽ chạy tại: http://localhost:5173

## Tài khoản test

| Role  | Email                  | Password  |
|-------|------------------------|-----------|
| Admin | admin@trungcinema.vn  | admin123  |
| User  | user@trungcinema.vn   | user123   |

## API Endpoints

### Authentication
- `POST /api/auth/register` - Đăng ký
- `POST /api/auth/login` - Đăng nhập
- `POST /api/auth/logout` - Đăng xuất
- `POST /api/auth/refresh` - Refresh token
- `GET /api/auth/me` - Lấy thông tin user

### Movies
- `GET /api/movies` - Danh sách phim (pagination, filter)
- `GET /api/movies/:id` - Chi tiết phim
- `GET /api/movies/featured` - Phim nổi bật
- `GET /api/movies/upcoming` - Phim sắp chiếu
- `GET /api/movies/genres` - Danh sách thể loại

### Showtimes
- `GET /api/showtimes` - Danh sách lịch chiếu
- `GET /api/showtimes/:id` - Chi tiết suất chiếu
- `GET /api/showtimes/movie/:movieId` - Lịch chiếu theo phim
- `POST /api/showtimes/:id/lock-seats` - Giữ ghế
- `POST /api/showtimes/:id/unlock-seats` - Mở ghế

### Bookings
- `POST /api/bookings` - Tạo đơn đặt vé
- `POST /api/bookings/confirm-payment` - Xác nhận thanh toán
- `GET /api/bookings/my-bookings` - Lịch sử đặt vé
- `PUT /api/bookings/:id/cancel` - Hủy đặt vé

### Admin
- `GET /api/admin/dashboard` - Thống kê dashboard
- `GET /api/admin/users` - Danh sách người dùng
- `GET /api/admin/bookings` - Danh sách đặt vé

## Mock Mode
Frontend có sẵn mock data trong `src/mock/data.js`. Khi backend không chạy, frontend vẫn hiển thị dữ liệu mẫu.

## Database Schema

- **Users**: name, email, password, phone, role, avatar, favorites
- **Movies**: title, slug, description, genres, duration, poster, backdrop, cast, director, rating, status
- **Theaters**: name, city, address, rooms (nested)
- **Showtimes**: movieId, theaterId, roomId, date, startTime, price, bookedSeats, lockedSeats
- **Bookings**: userId, showtimeId, seats, totalPrice, bookingCode, paymentStatus
- **Promotions**: title, code, discount, startDate, endDate

## Environment Variables

### Backend (.env)
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/trung_cinema
JWT_ACCESS_SECRET=your_secret_key
JWT_REFRESH_SECRET=your_refresh_secret
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
```

### Frontend (.env)
```env
VITE_API_BASE_URL=http://localhost:5000/api
VITE_APP_NAME=Trung Cinema
```

## Development

```bash
# Cả backend và frontend cùng chạy
# Backend: http://localhost:5000
# Frontend: http://localhost:5173

# Proxy API đã được cấu hình trong vite.config.js
# Frontend gọi /api/* sẽ tự động proxy sang backend
```

## Build Production

```bash
cd frontend
npm run build
# Output: dist/
```

## Notes

- Ghế được lock trong 5 phút khi chọn
- Tránh duplicate booking bằng cách kiểm tra bookedSeats trước khi tạo đơn
- JWT access token hết hạn sau 15 phút, refresh token sau 7 ngày
- Tất cả API có JWT authentication (ngoại trừ public routes)
- Role admin có full access, user chỉ có quyền của mình

## License
MIT
