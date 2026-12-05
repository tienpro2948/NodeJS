// Bài 4 - Bt03: Trạm gác, hệ thống giám sát truy cập (Express)
// Tác giả: Nguyễn Trần Nhật Tiến
const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
// Mã truy cập giả lập cho trang quản trị (có thể đổi bằng biến môi trường ADMIN_CODE)
const ADMIN_CODE = process.env.ADMIN_CODE || 'tram-gac-2026';
const MO_TRAM = new Date();
const SO_DONG_TOI_DA = 40;
const TRANG_BIET = ['/', '/news', '/admin', '/stats'];

// Dữ liệu giám sát lưu trong bộ nhớ (khởi động lại server sẽ về 0)
const thongKe = { tong: 0, theoTrang: {}, theoMethod: {}, theoMa: {} };
const nhatKy = []; // dòng mới nhất nằm đầu mảng

/* ---------- Hàm tiện ích ---------- */
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const gio = (d) => d.toLocaleString('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' }); // 2026-12-05 13:52:10
function khoangThoiGian(ms) {
  const s = Math.floor(ms / 1000);
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), giay = s % 60;
  return `${h} giờ ${m} phút ${giay} giây`;
}
const tang = (obj, key) => { obj[key] = (obj[key] || 0) + 1; };

/* ---------- Middleware 1: ghi nhật ký (thời gian, phương thức, đường dẫn) ---------- */
function ghiNhatKy(req, res, next) {
  const luc = new Date();
  const batDau = Date.now();
  res.on('finish', () => {
    const dong = { time: luc, method: req.method, path: req.path, status: res.statusCode, ms: Date.now() - batDau };
    nhatKy.unshift(dong);
    if (nhatKy.length > SO_DONG_TOI_DA) nhatKy.pop();
    // Dòng này là thứ bạn sẽ thấy trong tab Logs của host. Chỉ ghi req.path, không ghi ?code=... nên mã không bị lộ.
    console.log(`[${gio(luc)}] ${req.method} ${req.path} -> ${res.statusCode} (${dong.ms}ms)`);
  });
  next();
}

/* ---------- Middleware 2: đếm số yêu cầu gửi đến máy chủ ---------- */
function demYeuCau(req, res, next) {
  thongKe.tong++;
  tang(thongKe.theoMethod, req.method);
  tang(thongKe.theoTrang, TRANG_BIET.includes(req.path) ? req.path : '(đường dẫn khác)');
  res.on('finish', () => tang(thongKe.theoMa, res.statusCode));
  next();
}

/* ---------- Middleware 3: cổng kiểm soát trang quản trị ---------- */
function canMaTruyCap(req, res, next) {
  const maGui = req.query.code || req.get('x-access-code');
  if (maGui === ADMIN_CODE) return next();
  const sai = Boolean(maGui);
  res.status(403).send(layout('Cổng quản trị đang khóa', 'admin', `
    <section class="head"><h1>Cổng quản trị đang khóa</h1>
    <p>${sai ? 'Mã vừa nhập không đúng.' : 'Khu vực này cần mã truy cập.'} Máy chủ trả về mã trạng thái 403.</p></section>
    <form class="unlock" action="/admin" method="get">
      <label for="code">Mã truy cập</label>
      <input id="code" name="code" type="password" autocomplete="off" required>
      <button>Mở khóa</button>
    </form>`));
}

/* ---------- Giao diện ---------- */
function layout(title, active, body) {
  const nav = (href, label, key) => `<a href="${href}"${active === key ? ' aria-current="page"' : ''}>${label}</a>`;
  return `<!doctype html>
<html lang="vi">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)} | Trạm Gác</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;700&family=JetBrains+Mono:wght@500;700&family=Lexend:wght@500;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/style.css">
</head>
<body>
  <header class="top">
    <a class="brand" href="/"><span class="barrier"></span>Trạm Gác</a>
    <nav>
      ${nav('/', 'Trang chủ', 'home')}
      ${nav('/news', 'Tin tức', 'news')}
      ${nav('/admin', 'Quản trị', 'admin')}
      ${nav('/stats', 'Thống kê', 'stats')}
    </nav>
  </header>
  <main>${body}</main>
  <footer>Bài 4, Express. Nguyễn Trần Nhật Tiến</footer>
</body>
</html>`;
}

function odo(n) {
  const so = String(n).padStart(5, '0');
  return `<div class="odo" role="img" aria-label="${n} lượt truy cập">${[...so].map((d) => `<span>${d}</span>`).join('')}</div>`;
}

function den(ma, nhan) {
  return `<div class="lamp l${ma}"><span class="bulb"></span><b>${thongKe.theoMa[ma] || 0}</b><span>${nhan}</span></div>`;
}

function soTruc(rows) {
  if (!rows.length) return '<p class="muted">Sổ trực còn trống.</p>';
  const dong = rows.map((r) => `<tr>
      <td>${gio(r.time)}</td><td>${esc(r.method)}</td><td>${esc(r.path)}</td>
      <td><span class="stamp st-${r.status}">${r.status}</span></td><td>${r.ms} ms</td></tr>`).join('');
  return `<div class="scroll"><table class="ledger">
    <thead><tr><th>Thời gian</th><th>Phương thức</th><th>Đường dẫn</th><th>Mã</th><th>Xử lý</th></tr></thead>
    <tbody>${dong}</tbody></table></div>`;
}

function bangDem(obj, tieuDe) {
  const rows = Object.entries(obj).sort((a, b) => b[1] - a[1])
    .map(([k, v]) => `<tr><td>${esc(k)}</td><td class="num">${v}</td></tr>`).join('');
  return `<div class="scroll"><table class="plain"><thead><tr><th>${tieuDe}</th><th class="num">Lượt</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}

/* ---------- Dữ liệu trang tin tức ---------- */
const tinTuc = [
  { ngay: '01/12/2026', tieuDe: 'Trạm gác bắt đầu ghi sổ', nd: 'Từ hôm nay, mọi yêu cầu đến máy chủ đều được ghi lại thời gian, phương thức và đường dẫn.' },
  { ngay: '02/12/2026', tieuDe: 'Cổng quản trị yêu cầu mã truy cập', nd: 'Ai vào khu quản trị mà không có mã sẽ nhận trạng thái 403 và được hướng dẫn nhập mã.' },
  { ngay: '04/12/2026', tieuDe: 'Cách đọc server logs trên host', nd: 'Mở tab Logs của dịch vụ, truy cập website rồi quan sát các dòng mới xuất hiện theo thời gian thực.' },
  { ngay: '05/12/2026', tieuDe: 'Gói miễn phí sẽ ngủ khi vắng khách', nd: 'Khi lâu không có ai ghé, máy chủ tạm nghỉ, bộ đếm cũng về 0 sau lần khởi động tiếp theo.' }
];

/* ---------- Thứ tự middleware ---------- */
app.disable('x-powered-by');
app.get('/favicon.ico', (req, res) => res.status(204).end());
app.use(express.static(path.join(__dirname, 'public')));
app.use(ghiNhatKy);
app.use(demYeuCau);

/* ---------- Các trang ---------- */
app.get('/', (req, res) => {
  res.send(layout('Trang chủ', 'home', `
    <section class="hero">
      <h1>Mọi lượt ghé đều được ghi sổ</h1>
      <p>Trạm gác đứng trước máy chủ, ghi lại từng yêu cầu và đếm xem có bao nhiêu người đã đi qua.</p>
      ${odo(thongKe.tong)}
      <p class="muted">lượt truy cập từ khi trạm mở cửa</p>
    </section>
    <section class="gates" aria-label="Thử ba loại cổng">
      <a class="gate go" href="/news"><span class="bulb"></span><h2>Cổng mở</h2><p>Trang tin tức công khai, trả về 200.</p></a>
      <a class="gate wait" href="/admin"><span class="bulb"></span><h2>Cổng khóa</h2><p>Trang quản trị, thiếu mã sẽ nhận 403.</p></a>
      <a class="gate stop" href="/khong-co-trang-nay"><span class="bulb"></span><h2>Cổng không tồn tại</h2><p>Đường dẫn lạ, trả về 404.</p></a>
    </section>
    <p><a class="back" href="/stats">Xem bảng thống kê</a></p>`));
});

app.get('/news', (req, res) => {
  const bai = tinTuc.map((t) => `<article class="news"><time>${t.ngay}</time><h2>${esc(t.tieuDe)}</h2><p>${esc(t.nd)}</p></article>`).join('');
  res.send(layout('Tin tức', 'news', `<section class="head"><h1>Tin từ trạm</h1><p>Trang công khai, ai cũng vào được.</p></section>${bai}`));
});

app.get('/admin', canMaTruyCap, (req, res) => {
  res.send(layout('Phòng trực', 'admin', `
    <section class="head"><h1>Phòng trực</h1><p>Bạn đã nhập đúng mã. Đây là sổ trực đầy đủ, ${SO_DONG_TOI_DA} dòng mới nhất.</p></section>
    <dl class="facts">
      <div><dt>Tổng yêu cầu</dt><dd>${thongKe.tong}</dd></div>
      <div><dt>Trạm đã mở</dt><dd>${khoangThoiGian(Date.now() - MO_TRAM)}</dd></div>
      <div><dt>Dòng trong sổ</dt><dd>${nhatKy.length}</dd></div>
    </dl>
    ${soTruc(nhatKy)}
    <p class="muted">Mã được gửi qua ?code=... hoặc header x-access-code.</p>`));
});

app.get('/stats', (req, res) => {
  const khac = Object.entries(thongKe.theoMa).filter(([m]) => !['200', '403', '404'].includes(m)).reduce((t, [, v]) => t + v, 0);
  res.send(layout('Thống kê', 'stats', `
    <section class="head"><h1>Bảng thống kê</h1><p>Trạm đã mở được ${khoangThoiGian(Date.now() - MO_TRAM)}.</p></section>
    ${odo(thongKe.tong)}
    <p class="muted">tổng số yêu cầu, đã tính cả lượt xem trang này</p>
    <div class="lamps">${den(200, 'thành công')}${den(403, 'bị chặn')}${den(404, 'không tìm thấy')}
      <div class="lamp other"><span class="bulb"></span><b>${khac}</b><span>mã khác</span></div></div>
    <div class="two">
      <div><h2>Theo trang</h2>${bangDem(thongKe.theoTrang, 'Đường dẫn')}</div>
      <div><h2>Theo phương thức</h2>${bangDem(thongKe.theoMethod, 'Phương thức')}</div>
    </div>
    <h2>Sổ trực, 10 dòng mới nhất</h2>${soTruc(nhatKy.slice(0, 10))}`));
});

/* ---------- 404 và lỗi chung ---------- */
app.use((req, res) => {
  res.status(404).send(layout('Không tìm thấy trang', '', `
    <section class="head"><h1>Không tìm thấy trang</h1><p>Đường dẫn "${esc(req.path)}" không có trong trạm. Máy chủ trả về mã trạng thái 404.</p></section>
    <p><a class="back" href="/">Về trang chủ</a></p>`));
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).send(layout('Lỗi máy chủ', '', '<section class="head"><h1>Trạm gặp sự cố</h1><p>Có lỗi xảy ra phía máy chủ, hãy thử lại sau.</p></section>'));
});

app.listen(PORT, () => console.log(`Trạm gác mở cửa tại http://localhost:${PORT}`));