require('dotenv').config();
const express = require('express');
const connectDB = require('./src/config/db');
const taskRoutes = require('./src/routes/taskRoutes');

const app = express();
app.use(express.json());
app.use(express.static(require('path').join(__dirname, 'public')));

app.get('/', (req, res) => {
  res.status(200).json({ app: '🍳 Bếp Việc', loiChao: 'Mỗi công việc là một món đang chờ lên đĩa', api: '/api/tasks' });
});
app.use('/api/tasks', taskRoutes);

// 404: đường dẫn không tồn tại
app.use((req, res) => res.status(404).json({ success: false, message: 'Không tìm thấy đường dẫn' }));

// Xử lý lỗi tập trung (Express 5 tự chuyển lỗi của hàm async vào đây)
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed')
    return res.status(400).json({ success: false, message: 'JSON không đúng cú pháp' });
  if (err.name === 'ValidationError')
    return res.status(400).json({ success: false, message: 'Dữ liệu không hợp lệ', errors: Object.values(err.errors).map(e => e.message) });
  if (err.name === 'CastError')
    return res.status(400).json({ success: false, message: `Giá trị không hợp lệ: ${err.path}` });
  if (err.status >= 400 && err.status < 500)
    return res.status(400).json({ success: false, message: 'Yêu cầu không hợp lệ' });
  console.error(err);
  res.status(500).json({ success: false, message: 'Lỗi máy chủ' });
});

const PORT = process.env.PORT || 3000;
connectDB()
  .then(() => app.listen(PORT, () => console.log(`🍳 Bếp Việc mở cửa tại http://localhost:${PORT}`)))
  .catch(err => { console.error('Không kết nối được MongoDB:', err.message); process.exit(1); });
