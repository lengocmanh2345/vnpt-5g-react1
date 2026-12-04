// Quản lý người dùng (chỉ quản trị viên)
const router = require('express').Router();
const bcrypt = require('bcryptjs');
const db = require('../db');
const { verifyToken, requireRole } = require('../middleware/auth');
const K = require('../utils/kiemTra');

router.use('/users', verifyToken, requireRole('admin'));

router.get('/users', async (req, res) => {
  const role = K.motTrong(req.query.role || 'staff', ['staff', 'customer', 'admin'], 'Vai trò');
  const [rows] = await db.query(
    `SELECT u.id, u.username, u.phone, u.full_name, u.is_locked, u.created_at, c.address, c.cccd
     FROM users u LEFT JOIN customers c ON c.user_id = u.id
     WHERE u.role = ? ORDER BY u.id`, [role]);
  res.json(rows.map((u) => ({
    id: u.id, taiKhoan: u.username, hoTen: u.full_name, sdt: u.phone, biKhoa: !!u.is_locked,
    ngayTao: u.created_at, diaChi: u.address || '', cccd: u.cccd || '',
  })));
});

router.post('/users', async (req, res) => {
  const username = K.tenDangNhap(req.body.username);
  const fullName = K.chuoi(req.body.fullName, 'họ tên', { toiDa: 100, toiThieu: 2 });
  const password = K.matKhau(req.body.password);
  const role = K.motTrong(req.body.role || 'staff', ['staff', 'admin'], 'Vai trò');
  const [trung] = await db.query('SELECT id FROM users WHERE username = ?', [username]);
  if (trung.length) return res.status(409).json({ message: 'Tài khoản đã tồn tại.' });
  await db.query('INSERT INTO users (username, full_name, password, role) VALUES (?, ?, ?, ?)',
    [username, fullName, await bcrypt.hash(password, 10), role]);
  res.status(201).json({ message: 'Thêm thành công' });
});

router.put('/users/:username', async (req, res) => {
  const fullName = K.chuoi(req.body.fullName, 'họ tên', { toiDa: 100, toiThieu: 2 });
  const [rows] = await db.query("SELECT id FROM users WHERE username = ? AND role IN ('staff','admin')", [req.params.username]);
  if (!rows.length) return res.status(404).json({ message: 'Không tìm thấy.' });
  if (req.body.password) {
    const hash = await bcrypt.hash(K.matKhau(req.body.password), 10);
    await db.query('UPDATE users SET full_name = ?, password = ? WHERE id = ?', [fullName, hash, rows[0].id]);
  } else {
    await db.query('UPDATE users SET full_name = ? WHERE id = ?', [fullName, rows[0].id]);
  }
  res.json({ message: 'Cập nhật thành công' });
});

router.patch('/users/:username/lock', async (req, res) => {
  if (req.params.username === req.user.username) return res.status(400).json({ message: 'Không thể tự khóa tài khoản của mình.' });
  const khoa = req.body.biKhoa ? 1 : 0;
  const [r] = await db.query('UPDATE users SET is_locked = ? WHERE username = ? OR phone = ?', [khoa, req.params.username, req.params.username]);
  if (r.affectedRows === 0) return res.status(404).json({ message: 'Không tìm thấy.' });
  if (khoa) {
    // Nhân viên bị khóa: trả lại các cuộc chat đang phụ trách
    await db.query('UPDATE chat_sessions s JOIN users u ON u.id = s.staff_id SET s.staff_id = NULL WHERE u.username = ?', [req.params.username]);
  }
  res.json({ message: 'Cập nhật trạng thái thành công' });
});

module.exports = router;
