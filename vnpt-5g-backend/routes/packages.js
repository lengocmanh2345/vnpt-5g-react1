// Danh mục gói cước 5G
const router = require('express').Router();
const db = require('../db');
const { verifyToken, requireRole } = require('../middleware/auth');
const K = require('../utils/kiemTra');

const LOAI_KHACH = ['CA_NHAN', 'TO_CHUC'];

const docGoi = (body) => ({
  name: K.chuoi(body.name, 'tên gói', { toiDa: 100 }),
  price: K.soNguyenDuong(body.price, 'Giá cước', 100000000),
  speed: K.chuoi(body.speed, 'tốc độ', { toiDa: 30 }),
  data_limit: K.chuoi(body.data_limit, 'dung lượng data', { toiDa: 30 }),
  customer_type: K.motTrong(body.customer_type || 'CA_NHAN', LOAI_KHACH, 'Loại khách hàng'),
});

// Công khai: chỉ gói đang kinh doanh
router.get('/packages', async (req, res) => {
  const [rows] = await db.query("SELECT id, name, price, speed, data_limit, customer_type FROM service_packages WHERE status = 'active' ORDER BY id");
  res.json(rows);
});

router.get('/packages/all', verifyToken, requireRole('admin'), async (req, res) => {
  const [rows] = await db.query('SELECT * FROM service_packages ORDER BY id');
  res.json(rows);
});

router.post('/packages', verifyToken, requireRole('admin'), async (req, res) => {
  const g = docGoi(req.body);
  // Mã gói: dùng mã admin nhập nếu có, không thì để CSDL tự tăng
  const id = req.body.id ? K.soNguyenDuong(req.body.id, 'Mã gói', 999999) : null;
  const [trung] = await db.query('SELECT id FROM service_packages WHERE id = ? OR name = ?', [id, g.name]);
  if (trung.length) return res.status(409).json({ message: 'Mã hoặc tên gói đã tồn tại!' });
  const [r] = await db.query(
    'INSERT INTO service_packages (id, name, price, speed, data_limit, customer_type) VALUES (?, ?, ?, ?, ?, ?)',
    [id, g.name, g.price, g.speed, g.data_limit, g.customer_type]);
  res.status(201).json({ message: 'Thêm gói thành công!', id: r.insertId });
});

router.put('/packages/:id', verifyToken, requireRole('admin'), async (req, res) => {
  const id = K.soNguyenDuong(req.params.id, 'Mã gói');
  const g = docGoi(req.body);
  const [trung] = await db.query('SELECT id FROM service_packages WHERE name = ? AND id <> ?', [g.name, id]);
  if (trung.length) return res.status(409).json({ message: 'Tên gói đã tồn tại!' });
  const [r] = await db.query(
    'UPDATE service_packages SET name = ?, price = ?, speed = ?, data_limit = ?, customer_type = ? WHERE id = ?',
    [g.name, g.price, g.speed, g.data_limit, g.customer_type, id]);
  if (!r.affectedRows) return res.status(404).json({ message: 'Không tìm thấy gói cước.' });
  res.json({ message: 'Cập nhật thành công!' });
});

// Xóa mềm: giữ lại để các yêu cầu cũ vẫn tra được tên/giá gói
router.delete('/packages/:id', verifyToken, requireRole('admin'), async (req, res) => {
  const id = K.soNguyenDuong(req.params.id, 'Mã gói');
  const [[{ conLai }]] = await db.query("SELECT COUNT(*) AS conLai FROM service_packages WHERE status = 'active' AND id <> ?", [id]);
  if (!conLai) return res.status(400).json({ message: 'Phải giữ lại ít nhất 1 gói cước!' });
  const [r] = await db.query("UPDATE service_packages SET status = 'inactive' WHERE id = ?", [id]);
  if (!r.affectedRows) return res.status(404).json({ message: 'Không tìm thấy gói cước.' });
  res.json({ message: 'Đã ngừng kinh doanh gói cước!' });
});

module.exports = router;
