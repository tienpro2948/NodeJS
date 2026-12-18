# Bài 4: Website tra cứu sản phẩm với Express

**Sinh viên:** Nguyễn Trần Nhật Tiến

Mỗi sản phẩm là một tem giá treo (có lỗ xỏ dây, con dấu giá, mã vạch ở trang chi tiết). Tìm kiếm không phân biệt hoa thường và dấu tiếng Việt.

Các route:

| Đường dẫn | Chức năng |
|---|---|
| `/products` | Danh sách 12 sản phẩm |
| `/products/:id` | Chi tiết sản phẩm, id không tồn tại trả về 404 |
| `/search?name=...` | Tìm theo tên |
| `/filter?maxPrice=...` | Lọc sản phẩm có giá từ mức nhập trở xuống |

## Phần 1. Chạy trên localhost

```powershell
npm init -y
npm install express
npm pkg set scripts.start="node server.js"
npm start
```

![Chạy server](images/03-chay-server.png)

Danh sách sản phẩm (`localhost:3000/products`):

![Danh sách](images/04-products.png)

Chi tiết sản phẩm (`localhost:3000/products/3`):

![Chi tiết](images/05-chi-tiet.png)

Tìm kiếm (`localhost:3000/search?name=tai nghe`):

![Tìm kiếm](images/06-search.png)

Lọc theo giá (`localhost:3000/filter?maxPrice=500000`):

![Lọc giá](images/07-filter.png)

Không tìm thấy sản phẩm (`localhost:3000/products/99`):

![Không tìm thấy](images/08-khong-tim-thay.png)

## Phần 2. Triển khai trên Render (free host)

1. Đăng nhập https://render.com bằng tài khoản GitHub.
2. Chọn **New +** → **Web Service** → chọn repo `NodeJS`.
3. Cấu hình: **Root Directory** `B4/bai03`, **Build Command** `npm install`, **Start Command** `npm start`, **Instance Type** Free.
4. Bấm **Create Web Service**, chờ trạng thái **Live**.

Link ứng dụng: https://THAY-BANG-LINK-THAT.onrender.com/products

