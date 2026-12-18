const Book = require('../models/bookModel');
const { validateBook } = require('../utils/validateBook');

// Tạo lỗi 404 để middleware errorHandler xử lý
const createNotFound = (ma) => {
  const err = new Error(`Không tìm thấy sách có mã "${ma}".`);
  err.status = 404;
  return err;
};

const findOrThrow = (ma) => {
  const book = Book.findByMa(String(ma).toUpperCase());
  if (!book) throw createNotFound(ma);
  return book;
};

// Chuyển năm và số lượng từ chuỗi sang số trước khi lưu
const toBookData = (data) => ({
  ...data,
  namXuatBan: Number(data.namXuatBan),
  soLuong: Number(data.soLuong),
});

// GET /books: danh sách và tìm kiếm
exports.list = (req, res) => {
  const q = String(req.query.q || '').trim();
  const books = q ? Book.search(q) : Book.getAll();
  res.render('books/index', {
    title: 'Danh sách sách',
    books,
    total: Book.getAll().length,
    q,
    msg: req.query.msg || '',
  });
};

// GET /books/:ma: xem chi tiết
exports.detail = (req, res) => {
  const book = findOrThrow(req.params.ma);
  res.render('books/detail', { title: book.ten, book });
};

// GET /books/new: form thêm sách
exports.newForm = (req, res) => {
  res.render('books/form', { title: 'Thêm sách mới', isNew: true, book: {}, errors: {} });
};

// POST /books: lưu sách mới
exports.create = (req, res) => {
  const { data, errors } = validateBook(req.body, { isNew: true });

  if (!errors.ma && Book.findByMa(data.ma)) {
    errors.ma = 'Mã sách này đã tồn tại.';
  }
  if (Object.keys(errors).length > 0) {
    return res.status(400).render('books/form', {
      title: 'Thêm sách mới',
      isNew: true,
      book: data,
      errors,
    });
  }

  Book.create(toBookData(data));
  const msg = `Đã thêm sách "${data.ten}" thành công!`;
  res.redirect(`/books?msg=${encodeURIComponent(msg)}`);
};

// GET /books/:ma/edit: form sửa sách
exports.editForm = (req, res) => {
  const book = findOrThrow(req.params.ma);
  res.render('books/form', { title: `Sửa: ${book.ten}`, isNew: false, book, errors: {} });
};

// POST /books/:ma: cập nhật sách (mã sách không đổi)
exports.update = (req, res) => {
  const current = findOrThrow(req.params.ma);
  const { data, errors } = validateBook({ ...req.body, ma: current.ma }, { isNew: false });

  if (Object.keys(errors).length > 0) {
    return res.status(400).render('books/form', {
      title: `Sửa: ${current.ten}`,
      isNew: false,
      book: { ...data, ma: current.ma },
      errors,
    });
  }

  Book.update(current.ma, toBookData(data));
  res.redirect(`/books/${current.ma}`);
};

// POST /books/:ma/delete: xóa sách
exports.remove = (req, res) => {
  const book = findOrThrow(req.params.ma);
  Book.remove(book.ma);
  const msg = `Đã xóa sách "${book.ten}".`;
  res.redirect(`/books?msg=${encodeURIComponent(msg)}`);
};
