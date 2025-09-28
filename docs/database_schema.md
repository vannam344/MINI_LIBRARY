## Sơ đồ CSDL (MongoDB Collections)

### users

Nguồn: `backend/src/models/User.js`

Trường:

- `_id`: ObjectId
- `username`: String, required, unique
- `password`: String, required (được hash bằng bcrypt)
- `role`: String, enum ['user','admin'], default 'user'
- `createdAt`, `updatedAt`: Date (timestamps tự động)

Chỉ mục đề nghị:

- `username` unique index (đã implicit bởi schema unique)

### books

Nguồn: `backend/src/models/Book.js`

Trường:

- `_id`: ObjectId
- `title`: String, required
- `author`: String
- `category`: String
- `publisher`: String
- `isbn`: String
- `totalQty`: Number, default 1
- `availableQty`: Number, default 1
- `createdAt`: Date (default now)

Chỉ mục đề nghị:

- `title` (text hoặc regex)
- `author`
- `category`

### borrows

Nguồn: `backend/src/models/Borrow.js`

Trường:

- `_id`: ObjectId
- `user`: ObjectId -> users.\_id (ref 'User')
- `book`: ObjectId -> books.\_id (ref 'Book')
- `status`: String, enum ['requested','borrowed','returned','declined'], default 'requested'
- `approved`: Boolean, default false
- `approvedBy`: ObjectId -> users.\_id (admin)
- `borrowDate`: Date
- `dueDate`: Date
- `returnDate`: Date
- `createdAt`, `updatedAt`: Date (timestamps)

Chỉ mục đề nghị:

- `{ user: 1, status: 1 }`
- `{ book: 1, status: 1 }`
- `{ createdAt: -1 }`

### activitylogs

Nguồn: `backend/src/models/ActivityLog.js`

Trường:

- `_id`: ObjectId
- `user`: ObjectId -> users.\_id
- `book`: ObjectId -> books.\_id
- `action`: String (vd: 'request','approve','borrow','return','create','update','delete')
- `description`: String
- `status`: String (vd: 'pending','approved','borrowed','returned','rejected')
- `requestDate`, `approveDate`, `dueDate`, `returnDate`: Date
- `borrowId`: ObjectId -> borrows.\_id
- `createdAt`: Date (default now)

Chỉ mục đề nghị:

- `{ user: 1, createdAt: -1 }`
- `{ book: 1, createdAt: -1 }`
- `{ action: 1, createdAt: -1 }`

### Ghi chú dữ liệu mẫu

- Khi start lần đầu, nếu không có sách: hệ thống seed 20 sách vào `books`.
