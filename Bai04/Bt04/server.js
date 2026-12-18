// Bài 4 - Bt04: Sổ tính điểm học tập (Express + Pug)
// Tác giả: Nguyễn Trần Nhật Tiến
const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'pug');
app.set('views', path.join(__dirname, 'views'));
app.disable('x-powered-by');

// Trọng số theo đề bài: 20% thường xuyên, 30% giữa kỳ, 50% cuối kỳ
const TRONG_SO = { thuongXuyen: 20, giuaKy: 30, cuoiKy: 50 };

// Định dạng số kiểu Việt Nam: 8.35 -> "8,35"
app.locals.so = (n) => n.toFixed(2).replace('.', ',');

/* ---------- Lỗi dữ liệu đầu vào ---------- */
class LoiDuLieu extends Error {
  constructor(loi, cu) {
    super('Dữ liệu không hợp lệ');
    this.status = 400;
    this.loi = loi; // danh sách thông báo cần hiển thị
    this.cu = cu;   // giá trị người dùng đã nhập, để điền lại vào form
  }
}

/* ---------- Hàm tính toán ---------- */
function xepLoai(diem) {
  if (diem >= 9) return { ten: 'Xuất sắc', lop: 'tot', nhanXet: 'Kết quả rất tốt, hãy giữ vững phong độ.' };
  if (diem >= 8) return { ten: 'Giỏi', lop: 'tot', nhanXet: 'Nắm vững kiến thức, chỉ cần thêm một chút nữa là xuất sắc.' };
  if (diem >= 6.5) return { ten: 'Khá', lop: 'kha', nhanXet: 'Kết quả tốt, còn dư địa để cải thiện ở đầu điểm thấp nhất.' };
  if (diem >= 5) return { ten: 'Trung bình', lop: 'tb', nhanXet: 'Đã đạt, nên ôn lại phần còn yếu để an toàn hơn.' };
  if (diem >= 4) return { ten: 'Yếu', lop: 'yeu', nhanXet: 'Chưa đạt, cần học lại các phần trọng tâm.' };
  return { ten: 'Kém', lop: 'yeu', nhanXet: 'Chưa đạt, nên gặp giảng viên để lên kế hoạch học lại.' };
}

function docDiem(giaTri, ten, loi) {
  const chuoi = String(giaTri ?? '').trim().replace(',', '.');
  if (chuoi === '') { loi.push(`${ten} chưa được nhập.`); return null; }
  if (!/^-?\d+(\.\d+)?$/.test(chuoi)) { loi.push(`${ten} phải là một số, ví dụ 8 hoặc 7,5.`); return null; }
  const n = Number(chuoi);
  if (n < 0 || n > 10) { loi.push(`${ten} phải nằm trong khoảng từ 0 đến 10.`); return null; }
  return n;
}

/* ---------- Middleware kiểm tra dữ liệu đầu vào ---------- */
function kiemTraDauVao(req, res, next) {
  const b = req.body || {};
  const loi = [];

  const hoTen = String(b.hoTen ?? '').trim().replace(/\s+/g, ' ');
  if (!hoTen) loi.push('Họ và tên chưa được nhập.');
  else if (hoTen.length > 60) loi.push('Họ và tên không được dài quá 60 ký tự.');
  else if (!/^[\p{L}\p{M}\s'.-]+$/u.test(hoTen)) loi.push('Họ và tên chỉ gồm chữ cái và khoảng trắng.');

  const tx = docDiem(b.thuongXuyen, 'Điểm thường xuyên', loi);
  const gk = docDiem(b.giuaKy, 'Điểm giữa kỳ', loi);
  const ck = docDiem(b.cuoiKy, 'Điểm cuối kỳ', loi);

  if (loi.length) {
    const cu = {
      hoTen: String(b.hoTen ?? '').slice(0, 60),
      thuongXuyen: String(b.thuongXuyen ?? '').slice(0, 10),
      giuaKy: String(b.giuaKy ?? '').slice(0, 10),
      cuoiKy: String(b.cuoiKy ?? '').slice(0, 10)
    };
    return next(new LoiDuLieu(loi, cu));
  }
  req.duLieu = { hoTen, tx, gk, ck };
  next();
}

/* ---------- Middleware chung ---------- */
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: false, limit: '10kb' }));
app.use((req, res, next) => { // ghi log để xem trên host
  res.on('finish', () => console.log(`${new Date().toISOString()} ${req.method} ${req.path} -> ${res.statusCode}`));
  next();
});

/* ---------- Các route ---------- */
app.get('/', (req, res) => {
  res.render('index', { tieuDe: 'Tính điểm', loi: [], cu: {} });
});

app.post('/tinh-diem', kiemTraDauVao, (req, res) => {
  const { hoTen, tx, gk, ck } = req.duLieu;
  const tb = Math.round(tx * TRONG_SO.thuongXuyen + gk * TRONG_SO.giuaKy + ck * TRONG_SO.cuoiKy) / 100;
  res.render('ketqua', {
    tieuDe: 'Phiếu điểm',
    hoTen,
    thanhPhan: [
      { ten: 'Điểm thường xuyên', diem: tx, trongSo: TRONG_SO.thuongXuyen, dongGop: tx * TRONG_SO.thuongXuyen / 100 },
      { ten: 'Điểm giữa kỳ', diem: gk, trongSo: TRONG_SO.giuaKy, dongGop: gk * TRONG_SO.giuaKy / 100 },
      { ten: 'Điểm cuối kỳ', diem: ck, trongSo: TRONG_SO.cuoiKy, dongGop: ck * TRONG_SO.cuoiKy / 100 }
    ],
    tb,
    loai: xepLoai(tb),
    dat: tb >= 5
  });
});

// Gõ thẳng /tinh-diem trên thanh địa chỉ (GET) thì quay về form
app.get('/tinh-diem', (req, res) => res.redirect('/'));

/* ---------- 404 ---------- */
app.use((req, res) => {
  res.status(404).render('loi', { tieuDe: 'Không tìm thấy trang', ma: 404, thongBao: `Trang "${req.path}" không có trong sổ.` });
});

/* ---------- Middleware xử lý lỗi (4 tham số) ---------- */
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);

  // Lỗi nhập liệu: hiện lại form kèm danh sách lỗi và giữ nguyên giá trị đã nhập
  if (err instanceof LoiDuLieu) {
    return res.status(400).render('index', { tieuDe: 'Cần sửa dữ liệu', loi: err.loi, cu: err.cu });
  }

  const status = err.status || err.statusCode || 500;
  if (status >= 500) console.error(err);
  const thongBao = status === 413 ? 'Dữ liệu gửi lên quá lớn.'
    : status < 500 ? 'Yêu cầu không hợp lệ.'
    : 'Máy chủ gặp sự cố, bạn hãy thử lại sau.';
  res.status(status).render('loi', { tieuDe: 'Có lỗi xảy ra', ma: status, thongBao });
});

app.listen(PORT, () => console.log(`Sổ tính điểm chạy tại http://localhost:${PORT}`));