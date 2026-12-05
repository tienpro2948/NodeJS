# Bài 4 - Bt03: Trạm Gác, hệ thống giám sát truy cập

**Sinh viên:** Nguyễn Trần Nhật Tiến

Trạm gác đứng trước máy chủ Express: mỗi yêu cầu đi qua đều được ghi vào sổ trực và đếm số bằng đồng hồ cơ.

| Đường dẫn | Chức năng | Mã trả về |
|---|---|---|
| `/` | Trang chủ, đồng hồ đếm và ba cổng thử | 200 |
| `/news` | Tin tức công khai | 200 |
| `/admin` | Trang quản trị, cần mã truy cập | 403 nếu thiếu hoặc sai mã, 200 nếu đúng |
| `/stats` | Thống kê số yêu cầu và sổ trực | 200 |
| đường dẫn khác | Trang báo không tìm thấy | 404 |

Ba middleware, chạy theo thứ tự:
1. `ghiNhatKy`: ghi thời gian, phương thức, đường dẫn (kèm mã trạng thái và thời gian xử lý) ra console.
2. `demYeuCau`: đếm tổng yêu cầu, theo trang, theo phương thức, theo mã trạng thái.
3. `canMaTruyCap`: chỉ áp dụng cho `/admin`, kiểm tra mã giả lập `tram-gac-2026` gửi qua `?code=` hoặc header `x-access-code`.

## Phần 1. Chạy trên localhost

```powershell
npm init -y
npm install express
npm pkg set scripts.start="node server.js"
npm start
```

Terminal hiện `Trạm gác mở cửa tại http://localhost:3000` và mỗi lần truy cập có thêm một dòng nhật ký:

![Chạy server](images/03-chay-server.png)

Trang chủ (`localhost:3000/`):

![Trang chủ](images/04-trang-chu.png)

Tin tức, trả về 200 (`localhost:3000/news`):

![Tin tức](images/05-news.png)

Trang quản trị khi chưa có mã, trả về 403 (`localhost:3000/admin`):

![403](images/06-admin-403.png)

Trang quản trị khi nhập đúng mã, trả về 200 (`localhost:3000/admin?code=tram-gac-2026`):

![Admin](images/07-admin-200.png)

Bảng thống kê (`localhost:3000/stats`):

![Thống kê](images/08-stats.png)

Đường dẫn không tồn tại, trả về 404 (`localhost:3000/khong-co-trang-nay`):

![404](images/09-404.png)

## Phần 2. Triển khai trên Render (free host)

1. Đăng nhập https://render.com bằng tài khoản GitHub.
2. Chọn **New +**, chọn **Web Service**, chọn repo `NodeJS`.
3. Cấu hình: **Root Directory** `B4/bai04`, **Build Command** `npm install`, **Start Command** `npm start`, **Instance Type** Free.
4. Có thể thêm biến môi trường `ADMIN_CODE` ở mục Environment để đổi mã quản trị. Nếu không thêm, mã mặc định là `tram-gac-2026`.
5. Bấm **Create Web Service**, chờ trạng thái **Live**.

**Quan sát Server Logs:** mở dịch vụ trên Render, chọn tab **Logs**, rồi truy cập website ở tab khác. Mỗi lượt truy cập sinh ra một dòng như `[2026-12-05 14:10:02] GET /news -> 200 (3ms)`. Thử vào `/admin` không mã sẽ thấy dòng `403`, vào đường dẫn lạ sẽ thấy dòng `404`.

Link ứng dụng: https://THAY-BANG-LINK-THAT.onrender.com