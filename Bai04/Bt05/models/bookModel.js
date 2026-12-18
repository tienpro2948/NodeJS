// Model: lưu sách trong bộ nhớ (mảng). Tắt server thì dữ liệu mất, đủ cho bài thực hành.
let books = [
  { ma: 'SP001', ten: 'Dế Mèn phiêu lưu ký', tacGia: 'Tô Hoài', theLoai: 'Thiếu nhi', namXuatBan: 1941, soLuong: 12 },
  { ma: 'SP002', ten: 'Chí Phèo', tacGia: 'Nam Cao', theLoai: 'Tiểu thuyết', namXuatBan: 1941, soLuong: 7 },
  { ma: 'SP003', ten: 'Tắt đèn', tacGia: 'Ngô Tất Tố', theLoai: 'Tiểu thuyết', namXuatBan: 1939, soLuong: 5 },
  { ma: 'SP004', ten: 'Hoàng tử bé', tacGia: 'Antoine de Saint-Exupéry', theLoai: 'Thiếu nhi', namXuatBan: 1943, soLuong: 9 },
  { ma: 'SP005', ten: 'Nhà giả kim', tacGia: 'Paulo Coelho', theLoai: 'Tiểu thuyết', namXuatBan: 1988, soLuong: 11 },
  { ma: 'SP006', ten: 'Đắc nhân tâm', tacGia: 'Dale Carnegie', theLoai: 'Kỹ năng sống', namXuatBan: 1936, soLuong: 14 },
  { ma: 'SP007', ten: 'Sapiens: Lược sử loài người', tacGia: 'Yuval Noah Harari', theLoai: 'Lịch sử', namXuatBan: 2011, soLuong: 6 },
  { ma: 'SP008', ten: 'Lược sử thời gian', tacGia: 'Stephen Hawking', theLoai: 'Khoa học', namXuatBan: 1988, soLuong: 4 },
  { ma: 'SP009', ten: 'Mắt biếc', tacGia: 'Nguyễn Nhật Ánh', theLoai: 'Tiểu thuyết', namXuatBan: 1990, soLuong: 10 },
  { ma: 'SP010', ten: 'Đất rừng phương Nam', tacGia: 'Đoàn Giỏi', theLoai: 'Thiếu nhi', namXuatBan: 1957, soLuong: 8 },
];

// Bỏ dấu tiếng Việt để tìm kiếm không cần gõ dấu
const normalize = (text) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/đ/g, 'd');

const getAll = () => books;

const findByMa = (ma) => books.find((b) => b.ma === ma);

const search = (keyword) => {
  const k = normalize(keyword);
  return books.filter((b) =>
    [b.ma, b.ten, b.tacGia, b.theLoai].some((field) => normalize(field).includes(k))
  );
};

const create = (book) => {
  books.push(book);
  return book;
};

const update = (ma, data) => {
  const index = books.findIndex((b) => b.ma === ma);
  if (index === -1) return null;
  books[index] = { ...books[index], ...data, ma };
  return books[index];
};

const remove = (ma) => {
  const before = books.length;
  books = books.filter((b) => b.ma !== ma);
  return books.length < before;
};

module.exports = { getAll, findByMa, search, create, update, remove };
