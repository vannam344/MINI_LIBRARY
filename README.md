## Hướng dẫn chạy chương trình

### Yêu cầu môi trường

- Node.js >= 18
- MongoDB Community Server (local) hoặc connection string khác
- NPM hoặc Yarn (mặc định dùng npm)

### 1) Backend (Express + MongoDB)

Thư mục: `backend/`

1. Cài đặt phụ thuộc

```
cd backend
npm install
```

2. Cấu hình môi trường (tuỳ chọn)
   Tạo file `.env` trong `backend/` nếu muốn override mặc định:

```
PORT=5000
MONGO_URI=mongodb://localhost:27017/mini_library
JWT_SECRET=your-production-secret
```

3. Chạy MongoDB (local)

- Windows: mở MongoDB Service hoặc chạy `mongod`
- Linux/macOS: `sudo systemctl start mongod`

4. Khởi chạy server

```
npm run start
```

Server lắng nghe tại: `http://localhost:5000`

Ghi chú:

- Lần chạy đầu nếu `books` rỗng, hệ thống tự seed 20 sách mẫu.

### API base URL

- Mặc định: `http://localhost:5000/api`
- Các route chính:
  - Auth: `/auth/login`, `/auth/register`, `/auth/admin-exists`
  - Books: `/books` (GET list + query `q`, `author`, `category`), `/:id` (GET), `/` (POST admin), `/:id` (PUT admin), `/:id` (DELETE admin)
  - Borrows: `/borrows` (POST request), `/:borrowId/approve` (PUT admin), `/:borrowId/decline` (PUT admin), `/:borrowId/return` (PUT), `/my` (GET), `/` (GET admin)
  - Activities: `/activities/my` (GET), `/activities/all` (GET admin)

### 2) Frontend (React CRA)

Thư mục: `frontend/`

1. Cài đặt phụ thuộc

```
cd ../frontend
npm install
```

2. Cấu hình API (tuỳ chọn)
   Nếu có biến môi trường riêng, cấu hình trong `src/api/axios.js` hoặc `.env` CRA như `REACT_APP_API_BASE` (nếu đã được sử dụng). Mặc định axios trỏ tới `localhost:5000` (tuỳ file cấu hình hiện tại).

3. Chạy development server

```
npm start
```

Frontend tại: `http://localhost:3000`

### Đăng nhập & Quyền hạn

- Đăng ký user qua `/api/auth/register`.
- Nếu chưa có admin, có thể đăng ký admin lần đầu; sau đó chỉ admin hiện hữu mới tạo admin mới (theo logic trong route `auth`).
- Gửi token JWT qua header: `Authorization: Bearer <token>`.

### Kiểm thử nhanh bằng cURL

```
# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"user1","password":"password"}'

# List sách
curl -X GET "http://localhost:5000/api/books?q=python"

# Tạo sách (admin)
curl -X POST http://localhost:5000/api/books \
  -H "Authorization: Bearer YOUR_JWT" \
  -H "Content-Type: application/json" \
  -d '{"title":"New Book","author":"Me","totalQty":3}'
```

### Sự cố thường gặp

- Không kết nối MongoDB: kiểm tra `MONGO_URI` và dịch vụ mongod.
- 401/403: thiếu token hoặc không đủ quyền admin.
- CORS: Backend đã bật CORS; đảm bảo frontend gọi đúng origin/port.
