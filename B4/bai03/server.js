// Bài 4: Website tra cứu sản phẩm (Express)
// Tác giả: Nguyễn Trần Nhật Tiến
const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, 'public')));

/* ---------- 1. Dữ liệu: 12 sản phẩm (mã, tên, giá, danh mục) ---------- */
const products = [
  { id: 1,  ma: 'SP001', ten: 'Tai nghe Bluetooth Sonic Air', gia: 890000,  danhMuc: 'Âm thanh',     moTa: 'Chống ồn chủ động, pin 30 giờ, kết nối hai thiết bị cùng lúc.' },
  { id: 2,  ma: 'SP002', ten: 'Chuột không dây Glide M2',     gia: 290000,  danhMuc: 'Phụ kiện',     moTa: 'Cảm biến 4000 DPI, click êm, dùng một viên pin AA khoảng 12 tháng.' },
  { id: 3,  ma: 'SP003', ten: 'Bàn phím cơ Keyra 75',         gia: 1450000, danhMuc: 'Phụ kiện',     moTa: 'Layout 75%, hot-swap switch, đèn nền trắng, kết nối USB-C.' },
  { id: 4,  ma: 'SP004', ten: 'Màn hình Vista 24 inch IPS',   gia: 3290000, danhMuc: 'Màn hình',     moTa: 'Full HD, 75Hz, viền mỏng, có cổng HDMI và DisplayPort.' },
  { id: 5,  ma: 'SP005', ten: 'Loa mini Cube Go',             gia: 650000,  danhMuc: 'Âm thanh',     moTa: 'Nhỏ như lòng bàn tay, chống nước IPX5, phát nhạc liên tục 10 giờ.' },
  { id: 6,  ma: 'SP006', ten: 'Sạc nhanh GaN 65W',            gia: 520000,  danhMuc: 'Sạc & cáp',    moTa: 'Hai cổng USB-C và một USB-A, sạc được cả laptop lẫn điện thoại.' },
  { id: 7,  ma: 'SP007', ten: 'Cáp USB-C bọc dù 1m',          gia: 120000,  danhMuc: 'Sạc & cáp',    moTa: 'Bọc dù chống rối, hỗ trợ sạc 100W và truyền dữ liệu 480Mbps.' },
  { id: 8,  ma: 'SP008', ten: 'Webcam Clear 1080p',           gia: 740000,  danhMuc: 'Phụ kiện',     moTa: 'Micro kép khử ồn, nắp che riêng tư, cắm là dùng.' },
  { id: 9,  ma: 'SP009', ten: 'Ổ cứng SSD 512GB',             gia: 1190000, danhMuc: 'Lưu trữ',      moTa: 'Chuẩn NVMe, tốc độ đọc tối đa 3500MB/s, bảo hành 3 năm.' },
  { id: 10, ma: 'SP010', ten: 'USB Pico 64GB',                gia: 150000,  danhMuc: 'Lưu trữ',      moTa: 'Vỏ kim loại nhỏ gọn, chuẩn USB 3.2, mang theo móc khóa được.' },
  { id: 11, ma: 'SP011', ten: 'Đèn bàn LED Lumo',             gia: 430000,  danhMuc: 'Góc làm việc', moTa: 'Ba mức màu ánh sáng, chỉnh độ sáng cảm ứng, chân đèn gập được.' },
  { id: 12, ma: 'SP012', ten: 'Giá đỡ laptop Alu Rise',       gia: 360000,  danhMuc: 'Góc làm việc', moTa: 'Nhôm nguyên khối, nâng 6 góc độ, gấp gọn bỏ vừa balo.' }
];

/* ---------- Hàm tiện ích ---------- */
const vnd = (n) => n.toLocaleString('vi-VN') + ' ₫';
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// Bỏ dấu tiếng Việt để tìm "am thanh" vẫn ra "Âm thanh"
const bare = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().trim();

/* ---------- Giao diện (HTML dựng bằng template string) ---------- */
function layout({ title, body, active = '', name = '', maxPrice = '' }) {
  const nav = (href, label, key) =>
    `<a href="${href}"${active === key ? ' aria-current="page"' : ''}>${label}</a>`;
  return `<!doctype html>
<html lang="vi">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)} · Tem Giá</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;700&family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/style.css">
</head>
<body>
  <header class="top">
    <a class="brand" href="/products"><span class="brand-hole"></span>Tem Giá</a>
    <nav>${nav('/products', 'Tất cả sản phẩm', 'products')}</nav>
    <form class="tool" action="/search" method="get" role="search">
      <label for="q">Tìm theo tên</label>
      <input id="q" name="name" value="${esc(name)}" placeholder="vd: tai nghe" autocomplete="off">
      <button>Tìm</button>
    </form>
    <form class="tool" action="/filter" method="get">
      <label for="p">Giá tối đa (₫)</label>
      <input id="p" name="maxPrice" type="number" min="0" step="10000" value="${esc(maxPrice)}" placeholder="vd: 500000">
      <button>Lọc</button>
    </form>
  </header>
  <main>${body}</main>
  <footer>Bài 4 · Express · Nguyễn Trần Nhật Tiến</footer>
</body>
</html>`;
}

function tag(p) {
  return `<li class="tag">
    <a href="/products/${p.id}" aria-label="Xem chi tiết ${esc(p.ten)}">
      <span class="tag-code">${esc(p.ma)}</span>
      <h3>${esc(p.ten)}</h3>
      <span class="tag-cat">${esc(p.danhMuc)}</span>
      <span class="tag-price">${vnd(p.gia)}</span>
    </a>
  </li>`;
}

function listBody(heading, items, sub = '') {
  const content = items.length
    ? `<ul class="rack">${items.map(tag).join('')}</ul>`
    : '';
  return `<section class="head"><h1>${heading}</h1><p>${sub}</p></section>${content}`;
}

function emptyBody(heading, message, hint) {
  return `<section class="head"><h1>${heading}</h1></section>
  <div class="empty"><p class="empty-msg">${message}</p><p>${hint}</p><a class="back" href="/products">Xem tất cả sản phẩm</a></div>`;
}

/* ---------- 2. Các route ---------- */

// Trang chủ -> danh sách
app.get('/', (req, res) => res.redirect('/products'));

// Danh sách sản phẩm
app.get('/products', (req, res) => {
  res.send(layout({
    title: 'Danh sách sản phẩm',
    active: 'products',
    body: listBody('Tất cả sản phẩm', products, `${products.length} sản phẩm đang có trên kệ`)
  }));
});

// Chi tiết sản phẩm
app.get('/products/:id', (req, res) => {
  const id = Number(req.params.id);
  const p = Number.isInteger(id) ? products.find((x) => x.id === id) : undefined;

  if (!p) {
    return res.status(404).send(layout({
      title: 'Không tìm thấy sản phẩm',
      body: emptyBody(
        'Không tìm thấy sản phẩm',
        `Không có sản phẩm nào mang mã "${esc(req.params.id)}".`,
        `Mã hợp lệ là số từ 1 đến ${products.length}.`
      )
    }));
  }

  res.send(layout({
    title: p.ten,
    body: `<a class="back" href="/products">Quay lại danh sách</a>
    <article class="detail">
      <div class="big-tag">
        <span class="tag-code">${esc(p.ma)}</span>
        <h1>${esc(p.ten)}</h1>
        <span class="tag-cat">${esc(p.danhMuc)}</span>
        <span class="tag-price">${vnd(p.gia)}</span>
        <div class="barcode" role="img" aria-label="Mã vạch minh họa"></div>
      </div>
      <dl>
        <dt>Mô tả</dt><dd>${esc(p.moTa)}</dd>
        <dt>Mã sản phẩm</dt><dd>${esc(p.ma)}</dd>
        <dt>Danh mục</dt><dd><a href="/search?name=${encodeURIComponent(p.danhMuc)}">${esc(p.danhMuc)}</a></dd>
        <dt>Giá</dt><dd>${vnd(p.gia)}</dd>
      </dl>
    </article>`
  }));
});

// Tìm kiếm theo tên: /search?name=...
app.get('/search', (req, res) => {
  const raw = (req.query.name || '').toString().trim();

  if (!raw) {
    return res.status(400).send(layout({
      title: 'Tìm kiếm',
      body: emptyBody('Chưa có từ khóa', 'Bạn chưa nhập tên sản phẩm cần tìm.', 'Thử: /search?name=tai nghe')
    }));
  }

  const key = bare(raw);
  const found = products.filter((p) => bare(p.ten).includes(key) || bare(p.danhMuc).includes(key));

  if (!found.length) {
    return res.status(404).send(layout({
      title: 'Không có kết quả',
      name: raw,
      body: emptyBody('Không có kết quả', `Không sản phẩm nào khớp với "${esc(raw)}".`, 'Hãy thử từ khóa ngắn hơn, ví dụ "chuột" hoặc "sạc".')
    }));
  }

  res.send(layout({
    title: `Tìm "${raw}"`,
    name: raw,
    body: listBody(`Kết quả cho "${esc(raw)}"`, found, `${found.length} sản phẩm phù hợp`)
  }));
});

// Lọc theo giá: /filter?maxPrice=...
app.get('/filter', (req, res) => {
  const raw = (req.query.maxPrice || '').toString().trim();
  const max = Number(raw);

  if (raw === '' || !Number.isFinite(max) || max < 0) {
    return res.status(400).send(layout({
      title: 'Lọc theo giá',
      maxPrice: raw,
      body: emptyBody('Mức giá chưa hợp lệ', 'Giá tối đa phải là một số không âm.', 'Thử: /filter?maxPrice=500000')
    }));
  }

  const found = products.filter((p) => p.gia <= max).sort((a, b) => a.gia - b.gia);

  if (!found.length) {
    const reNhat = Math.min(...products.map((p) => p.gia));
    return res.status(404).send(layout({
      title: 'Không có sản phẩm',
      maxPrice: raw,
      body: emptyBody('Không có sản phẩm trong tầm giá', `Chưa có sản phẩm nào từ ${vnd(max)} trở xuống.`, `Sản phẩm rẻ nhất hiện có giá ${vnd(reNhat)}.`)
    }));
  }

  res.send(layout({
    title: `Dưới ${vnd(max)}`,
    maxPrice: raw,
    body: listBody(`Từ ${vnd(max)} trở xuống`, found, `${found.length} sản phẩm, sắp xếp giá tăng dần`)
  }));
});

// Đường dẫn không tồn tại
app.use((req, res) => {
  res.status(404).send(layout({
    title: 'Không tìm thấy trang',
    body: emptyBody('Không tìm thấy trang', `Đường dẫn "${esc(req.path)}" không tồn tại.`, 'Các trang có sẵn: /products, /products/:id, /search, /filter.')
  }));
});

app.listen(PORT, () => console.log(`Server chạy tại http://localhost:${PORT}`));