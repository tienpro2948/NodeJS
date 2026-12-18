# Bt05 – Tủ Sách Ven Biển 🌊

Bài thực hành 04: web quản lý sách bằng **Express.js**, tổ chức theo mô hình **MVC**, giao diện dùng **EJS + CSS**.

## Phần 1: Chạy trên máy cá nhân (localhost)

### 1.1. Các lệnh đã thực hiện

```powershell
mkdir NodeJS\Bai04\Bt05
cd NodeJS\Bai04\Bt05
npm init -y
npm install express ejs
npm install -D nodemon
npm pkg set main=server.js 'scripts.start=node server.js' 'scripts.dev=nodemon server.js'
npm run dev
```

Sau khi clone về máy, chỉ cần chạy:

```powershell
cd NodeJS\Bai04\Bt05
npm install
npm run dev
```

Mở trình duyệt tại http://localhost:3000/books

### 1.2. Ảnh các bước chạy

| Bước | Mô tả | Ảnh |
|---|---|---|
| 1 | Khởi tạo project và cài thư viện | ![](images/buoc1.png) |
| 2 | Chạy server bằng `npm run dev` | ![](images/buoc2.png) |
| 3 | Trang danh sách sách | ![](images/buoc3.png) |
| 4 | Tìm kiếm không dấu | ![](images/buoc4.png) |
| 5 | Thêm sách và kiểm tra lỗi nhập liệu | ![](images/buoc5.png) |

### 1.3. Kết quả cuối cùng trên localhost

![Kết quả](images/ket-qua.png)

## Phần 2: Triển khai trên free host

- **Nền tảng:** Render (gói Free)
- **Link ứng dụng:** https://TEN_APP.onrender.com

Các bước triển khai:
1. Đẩy code lên GitHub (repo `NodeJS`, thư mục `Bai04/Bt05`).
2. Trên Render: New → Web Service → chọn repo `NodeJS`.
3. Root Directory: `Bai04/Bt05`
4. Build Command: `npm install`
5. Start Command: `npm start`
6. Chọn gói Free, rồi bấm Create Web Service.

## Cấu trúc MVC

- **Models:** `models/bookModel.js` (dữ liệu 10 quyển sách, các hàm CRUD và tìm kiếm)
- **Views:** `views/` (EJS: danh sách, chi tiết, form thêm/sửa, trang lỗi)
- **Controllers:** `controllers/bookController.js` (xử lý logic)
- **Routes:** `routes/bookRoutes.js` (định tuyến `/books`)
- **Middlewares:** ghi nhật ký (`logger.js`) và xử lý lỗi (`errorHandler.js`)
- **Utils:** `utils/validateBook.js` (kiểm tra dữ liệu)

## Phản hồi từ bạn học và cải tiến

| Người test | Phản hồi | Đã cải tiến |
|---|---|---|
| Bạn A | ... | ... |
| Bạn B | ... | ... |
| Bạn C | ... | ... |
