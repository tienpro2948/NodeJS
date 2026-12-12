const mongoose = require('mongoose');
const Task = require('../models/Task');

const FIELDS = ['title', 'description', 'dueDate', 'priority', 'status'];
const fail = (res, code, message) => res.status(code).json({ success: false, message });
const notFound = res => fail(res, 404, 'Không tìm thấy công việc');

// Kiểm tra body, trả về chuỗi lỗi hoặc null
function checkBody(body) {
  if (!body || Array.isArray(body) || Object.keys(body).length === 0) return 'Body phải là JSON object và không được rỗng';
  const la = Object.keys(body).filter(k => !FIELDS.includes(k));
  if (la.length) return `Trường không được phép: ${la.join(', ')}`;
  for (const k of ['title', 'description'])
    if (k in body && typeof body[k] !== 'string') return `${k} phải là chuỗi`;
  if ('dueDate' in body && (typeof body.dueDate !== 'string' || !/^\d{4}-\d{2}-\d{2}/.test(body.dueDate)))
    return 'dueDate phải có dạng YYYY-MM-DD';
  return null;
}

exports.getTasks = async (req, res) => {
  const filter = {};
  for (const key of ['status', 'priority']) {
    const value = req.query[key];
    if (value === undefined) continue;
    if (!Task.schema.path(key).enumValues.includes(value)) return fail(res, 400, `Giá trị lọc ${key} không hợp lệ`);
    filter[key] = value;
  }
  const data = await Task.find(filter).sort({ dueDate: 1 });
  res.status(200).json({ success: true, count: data.length, data });
};

exports.getTask = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return fail(res, 400, 'ID không hợp lệ');
  const task = await Task.findById(req.params.id);
  if (!task) return notFound(res);
  res.status(200).json({ success: true, data: task });
};

exports.createTask = async (req, res) => {
  const error = checkBody(req.body);
  if (error) return fail(res, 400, error);
  const task = await Task.create(req.body);
  res.status(201).json({ success: true, data: task });
};

// PUT cho phép gửi riêng những trường cần đổi
exports.updateTask = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return fail(res, 400, 'ID không hợp lệ');
  const error = checkBody(req.body);
  if (error) return fail(res, 400, error);
  const task = await Task.findById(req.params.id);
  if (!task) return notFound(res);
  task.set(req.body);
  await task.save();
  res.status(200).json({ success: true, data: task });
};

exports.deleteTask = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return fail(res, 400, 'ID không hợp lệ');
  const task = await Task.findByIdAndDelete(req.params.id);
  if (!task) return notFound(res);
  res.status(200).json({ success: true, message: 'Đã xóa công việc', data: task });
};
