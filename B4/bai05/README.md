# Bài 4 - Bt04: Sổ tính điểm học tập (Express + Pug)

**Sinh viên:** Nguyễn Trần Nhật Tiến

Ứng dụng nhận họ tên và ba đầu điểm qua biểu mẫu (phương thức POST), tính điểm trung bình theo trọng số rồi xếp loại. Kết quả hiện như bài được chấm bằng bút đỏ trên trang vở kẻ ô li.

- Giao diện: Pug (`views/layout.pug`, `index.pug`, `ketqua.pug`, `loi.pug`).
- Trọng số: thường xuyên 20%, giữa kỳ 30%, cuối kỳ 50%.
- Xếp loại: từ 9,0 Xuất sắc; từ 8,0 Giỏi; từ 6,5 Khá; từ 5,0 Trung bình; từ 4,0 Yếu; dưới 4,0 Kém.
- Middleware kiểm tra dữ liệu (`kiemTraDauVao`): họ tên không rỗng, tối đa 60 ký tự, chỉ gồm chữ cái; mỗi điểm phải là số từ 0 đến 10 (chấp nhận dấu phẩy như 7,5).
- Middleware xử lý lỗi (4 tham số): lỗi nhập liệu hiện lại form kèm danh sách lỗi (400); trang không có (404); lỗi khác (500).

| Đường dẫn | Phương thức | Chức năng |
|---|---|---|
| `/` | GET | Biểu mẫu nhập điểm |
| `/tinh-diem` | POST | Kiểm tra dữ liệu, tính và hiển thị kết quả |

## Phần 1. Chạy trên localhost

```powershell
npm init -y
npm install express pug
npm pkg set scripts.start="node server.js"
npm start
```

![Chạy server](images/03-chay-server.png)

Biểu mẫu (`localhost:3000/`):

![Biểu mẫu](images/04-form.png)

Nhập sai dữ liệu (để trống họ tên, điểm 11, điểm "abc") sẽ hiện danh sách lỗi:

![Báo lỗi](images/05-loi.png)

Nhập Nguyễn Văn A với điểm 8, 7,5 và 9: 8x20% + 7,5x30% + 9x50% = 8,35, xếp loại Giỏi:

![Kết quả](images/06-ket-qua.png)

Đường dẫn không tồn tại trả về 404 (`localhost:3000/abc`):

![404](images/07-404.png)

## Phần 2. Triển khai trên Render (free host)

1. Đăng nhập https://render.com bằng tài khoản GitHub.
2. Chọn **New +**, chọn **Web Service**, chọn repo `NodeJS`.
3. Cấu hình: **Root Directory** `B4/bai05`, **Build Command** `npm install`, **Start Command** `npm start`, **Instance Type** Free.
4. Bấm **Create Web Service**, chờ trạng thái **Live**.

Link ứng dụng: https://THAY-BANG-LINK-THAT.onrender.com

### Cập nhật ứng dụng trên hosting qua GitHub

Render đang theo dõi repo, nên mỗi lần `git push` lên nhánh `main` là Render tự build và triển khai lại. Ví dụ đã thực hiện: đổi dòng chân trang từ "Phiên bản 1.0" thành "Phiên bản 1.1".

```powershell
cd B4\bai05
$f = (Resolve-Path views\layout.pug).Path
$t = [IO.File]::ReadAllText($f)
[IO.File]::WriteAllText($f, $t.Replace('Phiên bản 1.0','Phiên bản 1.1'), (New-Object Text.UTF8Encoding($false)))
cd ..\..
git add B4/bai05
git commit -m "B4/bai05: cap nhat phien ban 1.1"
git push
```

Vào Render, mở tab **Events** sẽ thấy một lần deploy mới do commit này kích hoạt. Khi trạng thái là **Live**, tải lại trang web sẽ thấy chân trang đổi thành "Phiên bản 1.1".