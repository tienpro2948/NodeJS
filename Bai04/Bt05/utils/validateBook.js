const CURRENT_YEAR = new Date().getFullYear();

// Làm sạch và kiểm tra dữ liệu form.
// Trả về { data, errors }: data để điền lại form, errors chứa lỗi theo từng trường.
function validateBook(input = {}, { isNew }) {
  const data = {
    ma: String(input.ma ?? '').trim().toUpperCase(),
    ten: String(input.ten ?? '').trim(),
    tacGia: String(input.tacGia ?? '').trim(),
    theLoai: String(input.theLoai ?? '').trim(),
    namXuatBan: String(input.namXuatBan ?? '').trim(),
    soLuong: String(input.soLuong ?? '').trim(),
  };

  const errors = {};

  if (isNew && !/^[A-Z0-9]{3,10}$/.test(data.ma)) {
    errors.ma = 'Mã sách gồm 3–10 ký tự chữ hoặc số, không dấu, không khoảng trắng.';
  }
  if (data.ten.length < 2 || data.ten.length > 100) {
    errors.ten = 'Tên sách phải từ 2 đến 100 ký tự.';
  }
  if (data.tacGia.length < 2 || data.tacGia.length > 80) {
    errors.tacGia = 'Tác giả phải từ 2 đến 80 ký tự.';
  }
  if (!data.theLoai) {
    errors.theLoai = 'Vui lòng nhập thể loại.';
  }
  const year = Number(data.namXuatBan);
  if (!/^\d{4}$/.test(data.namXuatBan) || year < 1000 || year > CURRENT_YEAR) {
    errors.namXuatBan = `Năm xuất bản phải có 4 chữ số, từ 1000 đến ${CURRENT_YEAR}.`;
  }
  if (!/^\d+$/.test(data.soLuong) || Number(data.soLuong) > 9999) {
    errors.soLuong = 'Số lượng phải là số nguyên từ 0 đến 9999.';
  }

  return { data, errors };
}

module.exports = { validateBook };
