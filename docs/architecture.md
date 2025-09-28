## Kiến trúc Hệ thống Mini Library

### Tổng quan

Hệ thống gồm 2 phần chính:

- Backend: Node.js/Express + MongoDB (Mongoose ORM)
- Frontend: React (CRA) + React Router + Axios

Triển khai theo mô hình client-server. Frontend gọi REST API đến Backend. Backend kết nối MongoDB để lưu trữ.

### Sơ đồ kiến trúc (mô tả)

- Trình duyệt (React App)
  → HTTP (Axios/Fetch)
  → Express API (`/api/*`)
  → Business Controllers (Auth/Books/Borrows/Activities)
  → Mongoose Models (User/Book/Borrow/ActivityLog)
  → MongoDB

### Thành phần chính Backend

- `src/server.js`: Khởi động server, kết nối MongoDB, seed dữ liệu mẫu nếu rỗng.
- `src/app.js`: Khởi tạo Express, middleware CORS/JSON, mount routes `/api/auth`, `/api/books`, `/api/borrows`, `/api/activities`.
- `src/config/index.js`: Cấu hình cổng, URI MongoDB, JWT secret từ biến môi trường.
- Middlewares:
  - `auth`/`adminOnly`: Xác thực JWT, phân quyền admin cho các route quản trị.
- Routes:
  - `auth.js`: Đăng ký, đăng nhập, kiểm tra tồn tại admin.
  - `books.js`: Tìm/list, xem chi tiết, tạo/sửa/xoá sách (admin).
  - `borrows.js`: Yêu cầu mượn, duyệt/từ chối (admin), trả sách, danh sách mượn cá nhân/toàn bộ.
  - `activities.js`: Nhật ký hoạt động của tôi/toàn bộ (admin), tạo activity nội bộ.
- Controllers:
  - `borrowController.js`, `activityController.js`, `bookController.js`, `userController.js`, `authController.js` (tách logic nghiệp vụ khỏi routes).
- Models (Mongoose): `User`, `Book`, `Borrow`, `ActivityLog` ánh xạ collections MongoDB.

### Dòng chảy chính

1. Auth: `POST /api/auth/login` → cấp JWT (payload: id, role, exp) → client lưu token.
2. Sách: Client gọi `GET /api/books` (lọc theo `q`, `author`, `category`), hoặc CRUD (admin) với `Authorization: Bearer <token>`.
3. Mượn/Trả: Client tạo yêu cầu mượn `POST /api/borrows` → admin duyệt `PUT /api/borrows/:id/approve` → trả sách `PUT /api/borrows/:id/return`.
4. Activity: Ghi log khi tạo/cập nhật/xoá sách, yêu cầu/duyệt/borrow/return; xem log theo quyền.

### Bảo mật

- JWT trong header `Authorization: Bearer <token>`.
- Middleware `auth` giải mã JWT, gắn `req.user`.
- Middleware `adminOnly` chặn request không có quyền admin.

### Cấu hình & Môi trường

- `PORT` mặc định 5000.
- `MONGO_URI` mặc định `mongodb://localhost:27017/mini_library`.
- `JWT_SECRET` mặc định `devsecret` (cần override trong production).

### Frontend (React)

- CRA scripts: `start`, `build`, `test`.
- `src/api/axios.js`: cấu hình Axios gọi về backend.
- `src/context/AuthContext.js`: quản lý token người dùng và thông tin đăng nhập.
- Pages: `Login`, `Books`, `MyBorrows`, `AdminBooks`, `AdminApprovals`, `AdminActivityLog`.

### Logging & Seed

- Khi khởi động, nếu chưa có sách sẽ seed 20 sách mẫu.
- Log cơ bản bằng console khi kết nối DB và khi server lắng nghe cổng.
