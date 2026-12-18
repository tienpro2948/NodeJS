const express = require('express');
const controller = require('../controllers/bookController');

const router = express.Router();

router.get('/', controller.list);              // Danh sách + tìm kiếm
router.get('/new', controller.newForm);        // Form thêm sách
router.post('/', controller.create);           // Lưu sách mới
router.get('/:ma', controller.detail);         // Chi tiết sách
router.get('/:ma/edit', controller.editForm);  // Form sửa sách
router.post('/:ma', controller.update);        // Cập nhật sách
router.post('/:ma/delete', controller.remove); // Xóa sách

module.exports = router;
