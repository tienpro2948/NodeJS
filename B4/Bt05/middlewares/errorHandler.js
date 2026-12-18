// Middleware xử lý lỗi 404 và lỗi chung
function notFound(req, res, next) {
  const err = new Error(`Không tìm thấy trang: ${req.originalUrl}`);
  err.status = 404;
  next(err);
}

function errorHandler(err, req, res, next) {
  const status = err.status || 500;
  console.error(`[LỖI ${status}] ${err.message}`);

  if (res.headersSent) return next(err);

  res.status(status).render('error', {
    title: 'Có lỗi xảy ra',
    status,
    message: status === 500 ? 'Máy chủ gặp sự cố, vui lòng thử lại sau.' : err.message,
  });
}

module.exports = { notFound, errorHandler };
