# Trung Cinema - Admin Web

Web quản trị riêng biệt cho hệ thống rạp chiếu phim Trung Cinema.

## Cài đặt

```bash
cd admin-web
npm install
```

## Chạy

```bash
npm run dev
```

Web admin chạy tại: **http://localhost:5174**

Backend API chạy tại: **http://localhost:5000** (mặc định)

## Đăng nhập

Tài khoản admin mặc định:
- Email: `admin@trungcinema.vn`
- Mật khẩu: `admin123`

> **Lưu ý:** Tài khoản admin phải có `role: 'admin'` trong database MongoDB.
> Nếu chưa có, chạy script fix admin role:
> ```bash
> cd backend && node fix-admin-role.js
> ```

## Các trang

- `/` — Dashboard tổng quan
- `/movies` — Quản lý phim (CRUD)
- `/theaters` — Quản lý rạp chiếu (CRUD)
- `/showtimes` — Quản lý lịch chiếu (CRUD)
- `/bookings` — Quản lý đặt vé, cập nhật trạng thái
- `/users` — Quản lý người dùng, phân quyền
- `/promotions` — Quản lý khuyến mãi (CRUD)

## Proxy API

Vite proxy đã được cấu hình tự động chuyển `/api/*` sang backend (port 5000).
Không cần CORS config thêm.

## Tech Stack

- React 18 + Vite 5
- React Router v6
- TailwindCSS 3
- Framer Motion
- Lucide Icons
- date-fns
- axios (với interceptor cho JWT)
