const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  title: { type: String, required: [true, 'Tiêu đề là bắt buộc'], trim: true, maxlength: [100, 'Tiêu đề tối đa 100 ký tự'] },
  description: { type: String, trim: true, default: '' },
  dueDate: { type: Date, required: [true, 'Thời hạn là bắt buộc'] },
  priority: { type: String, enum: { values: ['low', 'medium', 'high'], message: 'priority phải là low, medium hoặc high' }, default: 'medium' },
  status: { type: String, enum: { values: ['pending', 'in_progress', 'completed'], message: 'status phải là pending, in_progress hoặc completed' }, default: 'pending' }
}, { timestamps: true, versionKey: false, toJSON: { virtuals: true } });

// Nét riêng: "nhiệt độ bếp", tính lúc trả về, không lưu vào database
taskSchema.virtual('nhietDo').get(function () {
  if (this.status === 'completed') return '🍽️ Đã lên đĩa';
  const soNgay = (this.dueDate.getTime() + 17 * 3600000 - Date.now()) / 86400000;
  if (soNgay < 0) return '🌋 Khét rồi (quá hạn)';
  if (soNgay <= 2 || this.priority === 'high') return '🔥 Lửa lớn';
  return '🫕 Liu riu';
});

module.exports = mongoose.model('Task', taskSchema);
