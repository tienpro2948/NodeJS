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
Bộ test nằm ở `postman/QuanlyCV.postman_collection.json` (có thể Import vào Postman). Ở đây bộ test được chạy bằng **Newman**, công cụ dòng lệnh của Postman.

Giữ server đang chạy, mở cửa sổ PowerShell thứ hai tại thư mục dự án:
```powershell
npx.cmd --yes newman run postman/QuanlyCV.postman_collection.json
```

| Request | Nội dung | Mã mong đợi |
|---|---|---|
| 01 | Thêm công việc | 201 |
| 02, 03 | Danh sách, chi tiết | 200 |
| 04 | Cập nhật | 200 |
| 05, 06 | Lọc đã hoàn thành, lọc ưu tiên cao | 200 |
| 07, 08, 09, 10 | Thiếu tiêu đề, priority sai, ngày sai, JSON hỏng | 400 |
| 11, 12, 13 | Bộ lọc sai, ID sai, body rỗng | 400 |
| 14 | Xóa | 200 |
| 15 | Xem công việc đã xóa | 404 |

### Kết quả cuối cùng
**15 request, 15 kiểm tra, 0 lỗi**
![Kết quả kiểm thử](images/12-runner.png)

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
[**DÁN-LINK-RENDER-VÀO-ĐÂY**](https://bep-viec-tienpro2948.onrender.com/)
