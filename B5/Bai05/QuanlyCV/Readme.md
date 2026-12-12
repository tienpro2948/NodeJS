# 🍳 Bếp Việc: API quản lý công việc hằng ngày

Mỗi công việc là một "món" trên bếp. Ngoài các trường theo yêu cầu, API trả thêm `nhietDo`: 🫕 Liu riu, 🔥 Lửa lớn, 🌋 Khét rồi (quá hạn), 🍽️ Đã lên đĩa.

**Công nghệ:** Node.js, Express 5, MongoDB, Mongoose 9, giao diện HTML/JavaScript.

## Cấu trúc thư mục
```
QuanlyCV/
├── server.js               khởi động server, xử lý lỗi
├── src/
│   ├── config/db.js        kết nối MongoDB
│   ├── models/Task.js
│   ├── controllers/taskController.js
│   └── routes/taskRoutes.js
├── public/index.html       giao diện web
├── postman/                bộ kiểm thử
└── images/                 ảnh minh chứng
```

## Danh sách API
| Method | Endpoint | Chức năng |
|---|---|---|
| GET | /api/tasks | Lấy danh sách công việc |
| GET | /api/tasks/:id | Xem chi tiết |
| POST | /api/tasks | Thêm công việc |
| PUT | /api/tasks/:id | Cập nhật (chỉ cần gửi trường muốn đổi) |
| DELETE | /api/tasks/:id | Xóa công việc |
| GET | /api/tasks?status=completed | Lọc công việc đã hoàn thành |
| GET | /api/tasks?priority=high | Lọc công việc ưu tiên cao |

| Trường | Ý nghĩa | Quy định |
|---|---|---|
| title | Tiêu đề | Bắt buộc, tối đa 100 ký tự |
| description | Mô tả | Không bắt buộc |
| dueDate | Thời hạn | Bắt buộc, YYYY-MM-DD |
| priority | Mức độ ưu tiên | low, medium, high |
| status | Trạng thái | pending, in_progress, completed |

Mã trạng thái: **200** thành công, **201** đã tạo, **400** dữ liệu không hợp lệ, **404** không tìm thấy, **500** lỗi máy chủ.

---

## Phần 1: Chạy trên máy cá nhân (localhost)

Cần có Node.js (20.19 trở lên), Git, MongoDB Community Server và Postman.

### Bước 1: Kiểm tra MongoDB
```powershell
Get-Service MongoDB      # Status phải là Running
```

### Bước 2: Tải mã nguồn và cài thư viện
```powershell
git clone https://github.com/tienpro2948/NodeJS.git
cd NodeJS/B5/Bai05/QuanlyCV
npm.cmd install
```

### Bước 3: Tạo file cấu hình
```powershell
Set-Content .env 'PORT=3000','MONGODB_URI=mongodb://127.0.0.1:27017/bepviec' -Encoding ascii
```

### Bước 4: Chạy server
```powershell
npm.cmd start
```
Mở http://localhost:3000 để dùng giao diện web.

![Khởi động server](images/02-npm-start.png)

### Bước 5: Kiểm thử bằng Postman
Import file `postman/QuanlyCV.postman_collection.json`, gửi lần lượt các request.

**Thêm công việc (201)**
![Thêm công việc](images/03-post-201.png)

**Danh sách công việc (200)**
![Danh sách](images/04-get-list.png)

**Chi tiết công việc (200)**
![Chi tiết](images/05-get-detail.png)

**Cập nhật công việc (200)**
![Cập nhật](images/06-put.png)

**Lọc công việc đã hoàn thành (200)**
![Lọc hoàn thành](images/07-filter-status.png)

**Lọc công việc ưu tiên cao (200)**
![Lọc ưu tiên cao](images/08-filter-priority.png)

**Dữ liệu không hợp lệ (400)**
![Dữ liệu không hợp lệ](images/09-invalid-400.png)

**Xóa công việc (200)**
![Xóa](images/10-delete.png)

### Kết quả cuối cùng
**Chạy toàn bộ collection (gồm cả các trường hợp 400, 404)**
![Kết quả Run collection](images/12-runner.png)

**Giao diện web**
![Giao diện web](images/16-giao-dien.png)

---

## Phần 2: Triển khai trên free host (Render + MongoDB Atlas)

Render không kết nối được MongoDB trên máy cá nhân, nên bản online dùng MongoDB Atlas.

### Bước 1: Tạo database trên MongoDB Atlas
1. Đăng ký tại https://www.mongodb.com/atlas và tạo cluster gói **Free**.
2. Tạo Database User (đặt mật khẩu mạnh, gồm chữ và số).
3. Vào **Network Access**, thêm `0.0.0.0/0`.
4. Chọn **Connect → Drivers**, chép chuỗi kết nối, thêm tên database:
   `mongodb+srv://<user>:<password>@<cluster>.mongodb.net/bepviec`

### Bước 2: Tạo Web Service trên Render
1. Đăng nhập https://render.com, chọn **New → Web Service**, kết nối repo `NodeJS`.
2. Cấu hình:

| Mục | Giá trị |
|---|---|
| Root Directory | `B5/Bai05/QuanlyCV` |
| Build Command | `npm install` |
| Start Command | `npm start` |
| Instance Type | Free |

3. Thêm biến môi trường `MONGODB_URI` bằng chuỗi kết nối Atlas (không đưa mật khẩu lên GitHub).
4. Bấm **Deploy** và chờ trạng thái **Live**.

### Bước 3: Kiểm tra bản online
Trong Postman, đổi biến `baseUrl` thành link Render rồi chạy lại collection.

Lưu ý: gói Free của Render tạm ngủ sau 15 phút không có truy cập, lần mở đầu tiên mất khoảng 1 phút.

### Link ứng dụng đã triển khai
**DÁN-LINK-RENDER-VÀO-ĐÂY**