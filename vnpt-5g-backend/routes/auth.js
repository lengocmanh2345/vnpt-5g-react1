// Đăng nhập, đăng ký, hồ sơ và đổi mật khẩu của người đang đăng nhập
const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');
const { jwtSecret, jwtExpires } = require('../config');
const { verifyToken } = require('../middleware/auth');
const { taoGioiHan } = require('../utils/gioiHan');
const K = require('../utils/kiemTra');

// Sai mật khẩu quá 5 lần trong 15 phút thì tạm khóa đăng nhập theo IP + tài khoản
const saiMatKhau = taoGioiHan(5, 15 * 60 * 1000);
const HASH_GIA = bcrypt.hashSync('tai-khoan-khong-ton-tai', 10);

const nguoiDungRaNgoai = (u) => ({
  id: u.id, username: u.username || u.phone, name: u.full_name, role: u.role, biKhoa: !!u.is_locked,
});

router.post('/login', async (req, res) => {
  const dinhDanh = String(req.body.phone || req.body.username || '').trim();
  const matKhau = String(req.body.password || '');
  if (!dinhDanh || !matKhau) return res.status(400).json({ message: 'Vui lòng nhập tài khoản và mật khẩu.' });
  const khoa = `${req.ip}|${dinhDanh}`;
  if (saiMatKhau.dangBiChan(khoa)) return res.status(429).json({ message: 'Sai quá nhiều lần. Vui lòng thử lại sau 15 phút.' });

  const [rows] = await db.query('SELECT * FROM users WHERE phone = ? OR username = ? LIMIT 1', [dinhDanh, dinhDanh]);
  const u = rows[0];
  // So sánh với chuỗi băm giả khi không có tài khoản để thời gian phản hồi như nhau
  const dung = await bcrypt.compare(matKhau, u ? u.password : HASH_GIA);
  if (!u || !dung) {
    saiMatKhau.vuot(khoa);
    return res.status(401).json({ message: 'Sai tài khoản hoặc mật khẩu' });
  }
  if (u.is_locked) return res.status(403).json({ message: 'Tài khoản đã bị khóa' });
  saiMatKhau.xoa(khoa);
  const token = jwt.sign({ id: u.id }, jwtSecret, { expiresIn: jwtExpires });
  res.json({ message: 'Đăng nhập thành công', token, user: nguoiDungRaNgoai(u) });
});

router.post('/register', async (req, res) => {
  const phone = K.soDienThoai(req.body.phone);
  const fullName = K.chuoi(req.body.full_name, 'họ tên', { toiDa: 100, toiThieu: 2 });
  const password = K.matKhau(req.body.password);
  const address = K.chuoi(req.body.address, 'địa chỉ', { batBuoc: false });
  const cccd = K.cccd(req.body.cccd);

  const [trung] = await db.query('SELECT id FROM users WHERE phone = ?', [phone]);
  if (trung.length) return res.status(409).json({ message: 'Số điện thoại này đã được đăng ký!' });
  if (cccd) {
    const [t2] = await db.query('SELECT user_id FROM customers WHERE cccd = ?', [cccd]);
    if (t2.length) return res.status(409).json({ message: 'Số CCCD này đã được đăng ký!' });
  }
  const hash = await bcrypt.hash(password, 10);
  const id = await db.giaoDich(async (c) => {
    const [r] = await c.query("INSERT INTO users (phone, password, full_name, role) VALUES (?, ?, ?, 'customer')", [phone, hash, fullName]);
    await c.query('INSERT INTO customers (user_id, address, cccd) VALUES (?, ?, ?)', [r.insertId, address, cccd]);
    return r.insertId;
  });
  res.status(201).json({ message: 'Đăng ký thành công!', id });
});

router.get('/auth/me', verifyToken, async (req, res) => {
  const [rows] = await db.query('SELECT id, username, phone, full_name, role, is_locked FROM users WHERE id = ?', [req.user.id]);
  res.json(nguoiDungRaNgoai(rows[0]));
});

// Hồ sơ đầy đủ của khách hàng đang đăng nhập
router.get('/me/profile', verifyToken, async (req, res) => {
  const [rows] = await db.query(
    `SELECT u.id, u.phone, u.username, u.full_name, u.role, c.address, c.cccd
     FROM users u LEFT JOIN customers c ON c.user_id = u.id WHERE u.id = ?`, [req.user.id]);
  const u = rows[0];
  res.json({ id: u.id, sdt: u.phone, taiKhoan: u.username, hoTen: u.full_name, vaiTro: u.role, diaChi: u.address || '', cccd: u.cccd || '' });
});

router.put('/me/profile', verifyToken, async (req, res) => {
  const hoTen = K.chuoi(req.body.hoTen, 'họ tên', { toiDa: 100, toiThieu: 2 });
  await db.query('UPDATE users SET full_name = ? WHERE id = ?', [hoTen, req.user.id]);
  if (req.user.role === 'customer') {
    const diaChi = K.chuoi(req.body.diaChi, 'địa chỉ');
    const cccd = K.cccd(req.body.cccd);
    if (cccd) {
      const [t] = await db.query('SELECT user_id FROM customers WHERE cccd = ? AND user_id <> ?', [cccd, req.user.id]);
      if (t.length) return res.status(409).json({ message: 'Số CCCD này đã thuộc về tài khoản khác.' });
    }
    // CCCD đã khai thì không cho tự sửa (tránh mạo danh); chỉ được khai lần đầu
    await db.query(
      `INSERT INTO customers (user_id, address, cccd) VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE address = VALUES(address), cccd = COALESCE(cccd, VALUES(cccd))`,
      [req.user.id, diaChi, cccd]);
  }
  res.json({ message: 'Đã cập nhật thông tin!' });
});

router.put('/me/password', verifyToken, async (req, res) => {
  const cu = String(req.body.matKhauCu || '');
  const moi = K.matKhau(req.body.matKhauMoi, 'Mật khẩu mới');
  if (moi === cu) return res.status(400).json({ message: 'Mật khẩu mới phải khác mật khẩu hiện tại.' });
  const [rows] = await db.query('SELECT password FROM users WHERE id = ?', [req.user.id]);
  if (!(await bcrypt.compare(cu, rows[0].password))) return res.status(400).json({ message: 'Mật khẩu hiện tại không đúng.' });
  await db.query('UPDATE users SET password = ? WHERE id = ?', [await bcrypt.hash(moi, 10), req.user.id]);
  res.json({ message: 'Đổi mật khẩu thành công!' });
});

module.exports = router;
