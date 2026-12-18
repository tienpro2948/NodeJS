const fs = require('fs');
const path = require('path');

// Middleware ghi nhật ký: in ra terminal và lưu vào logs/access.log
const logDir = path.join(__dirname, '..', 'logs');
fs.mkdirSync(logDir, { recursive: true });
const logFile = path.join(logDir, 'access.log');

function logger(req, res, next) {
  const start = Date.now();
  res.on('finish', () => {
    const line = `[${new Date().toISOString()}] ${req.method} ${req.originalUrl} ${res.statusCode} - ${Date.now() - start}ms`;
    console.log(line);
    fs.appendFile(logFile, line + '\n', () => {});
  });
  next();
}

module.exports = logger;
