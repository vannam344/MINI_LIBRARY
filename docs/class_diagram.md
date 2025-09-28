## Sơ đồ lớp (mô tả quan hệ)

Lớp/Schema chính và mối quan hệ:

```
User
  - _id: ObjectId
  - username: string (unique)
  - password: string (bcrypt hashed)
  - role: 'user' | 'admin'
  - createdAt, updatedAt

Book
  - _id: ObjectId
  - title: string (required)
  - author: string
  - category: string
  - publisher: string
  - isbn: string
  - totalQty: number
  - availableQty: number
  - createdAt

Borrow
  - _id: ObjectId
  - user: ObjectId -> User
  - book: ObjectId -> Book
  - status: 'requested' | 'borrowed' | 'returned' | 'declined'
  - approved: boolean
  - approvedBy: ObjectId -> User (admin)
  - borrowDate, dueDate, returnDate
  - createdAt, updatedAt

ActivityLog
  - _id: ObjectId
  - user: ObjectId -> User
  - book: ObjectId -> Book
  - action: string ('request','approve','borrow','return','create','update','delete')
  - description: string
  - status: string ('pending','approved','borrowed','returned','rejected')
  - requestDate, approveDate, dueDate, returnDate
  - borrowId: ObjectId -> Borrow
  - createdAt
```

Quan hệ:

- User 1..\* Borrow (một user có nhiều yêu cầu mượn)
- Book 1..\* Borrow (một sách có nhiều bản ghi mượn)
- User 1..\* ActivityLog (mỗi hành động gắn với một user)
- Book 1..\* ActivityLog (mỗi hành động có thể gắn với một sách)
- Borrow 1..1 ActivityLog (tuỳ hành động) thông qua `borrowId`

Trạng thái nghiệp vụ (mượn trả):

- requested → (admin approve) → borrowed → returned
- requested → (admin decline) → declined
