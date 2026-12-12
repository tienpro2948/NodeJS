const mongoose = require('mongoose');

module.exports = async () => {
  if (!process.env.MONGODB_URI) throw new Error('Thiếu biến MONGODB_URI');
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('✅ Đã kết nối MongoDB');
};
