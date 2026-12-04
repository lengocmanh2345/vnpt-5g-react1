// Tư vấn trực tuyến: khách thành viên, khách vãng lai, nhân viên và trợ lý AI
const router = require('express').Router();
const db = require('../db');
const { verifyToken, optionalAuth, requireRole } = require('../middleware/auth');
const { taoGioiHan } = require('../utils/gioiHan');
const { traLoiTuDong } = require('../services/troLyAI');
const K = require('../utils/kiemTra');

const GUEST_RE = /^GUEST-[0-9A-F]{8}$/;
const KEY_RE = /^(GUEST-[0-9A-F]{8}|0[0-9]{9})$/;
const guiNhieu = taoGioiHan(20, 60 * 1000); // tối đa 20 tin/phút cho mỗi IP/khách

const sachMa = (v) => (typeof v === 'string' && /^[\w-]{1,40}$/.test(v) ? v : null);
const maChat = (v) => {
  if (!KEY_RE.test(String(v || ''))) throw new K.LoiNhap('Mã cuộc chat không hợp lệ');
  return String(v);
};

const SELECT_CHAT = `
  SELECT c.id, c.client_id, c.chat_key, c.customer_id, c.loai, c.message,
         COALESCE(c.ho_ten, u.full_name) AS ho_ten, c.trang_thai, c.is_read, c.khach_da_xem, c.created_at
  FROM chat_messages c LEFT JOIN users u ON c.customer_id = u.id`;

const gomTin = (r) => ({
  id: r.client_id || `S${r.id}`, sdt: r.chat_key, loaiKhach: r.customer_id ? 'THANH_VIEN' : 'GUEST',
  loai: r.loai, noiDung: r.message, hoTen: r.ho_ten, trangThai: r.trang_thai,
  daDoc: !!r.is_read, khachDaXem: !!r.khach_da_xem,
  thoiDiem: new Date(r.created_at).getTime(), ngayTao: new Date(r.created_at).toLocaleString('vi-VN'),
});

// Trạng thái từng cuộc chat: AI tắt/bật, nhân viên phụ trách
const layPhien = async (keys) => {
  if (keys && !keys.length) return {};
  const sql = `SELECT s.chat_key, s.ai_off, u.username, u.full_name, u.is_locked
               FROM chat_sessions s LEFT JOIN users u ON u.id = s.staff_id`;
  const [rows] = keys ? await db.query(`${sql} WHERE s.chat_key IN (?)`, [keys]) : await db.query(sql);
  const out = {};
  rows.forEach((r) => {
    out[r.chat_key] = { aiTat: !!r.ai_off, phuTrach: r.username && !r.is_locked ? { taiKhoan: r.username, hoTen: r.full_name } : null };
  });
  return out;
};

const traVe = async (res, rows) => {
  const tinNhan = rows.map(gomTin);
  res.json({ tinNhan, phien: await layPhien([...new Set(tinNhan.map((t) => t.sdt))]) });
};

// Tạo phiên chat nếu chưa có (khóa ngoại chat_messages → chat_sessions)
const damBaoPhien = (key, customerId) =>
  db.query('INSERT IGNORE INTO chat_sessions (chat_key, customer_id) VALUES (?, ?)', [key, customerId]);

// Trình duyệt gửi lại cùng client_id (mạng chập chờn) thì coi như đã gửi, không tạo tin trùng
const chenTin = (c) => db.query(
  'INSERT INTO chat_messages (chat_key, client_id, customer_id, sender_id, loai, message, ho_ten, trang_thai, is_read) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
  [c.key, c.clientId, c.customerId, c.senderId || null, c.loai, c.message, c.hoTen, c.trangThai, c.daDoc ? 1 : 0])
  .catch((e) => { if (e.code !== 'ER_DUP_ENTRY') throw e; });

const docNoiDung = (body) => K.chuoi(body.message, 'nội dung tin nhắn', { toiDa: 2000 });

// Nhân viên chỉ thao tác trên chat chưa ai nhận hoặc do mình phụ trách; quản trị thì được tất cả
const kiemTraQuyenChat = async (user, key) => {
  if (user.role === 'admin') return;
  const [[s]] = await db.query('SELECT staff_id FROM chat_sessions WHERE chat_key = ?', [key]);
  if (s && s.staff_id && s.staff_id !== user.id) throw new K.LoiNhap('Cuộc chat này do nhân viên khác phụ trách.', 403);
};

// ---------- Đọc ----------
router.get('/chat/mine', verifyToken, requireRole('customer'), async (req, res) => {
  const [rows] = await db.query(`${SELECT_CHAT} WHERE c.chat_key = ? ORDER BY c.id`, [req.user.phone]);
  await traVe(res, rows);
});

router.get('/chat/guest/:guestId', async (req, res) => {
  if (!GUEST_RE.test(req.params.guestId)) return res.status(400).json({ message: 'Mã khách không hợp lệ' });
  const [rows] = await db.query(`${SELECT_CHAT} WHERE c.chat_key = ? AND c.customer_id IS NULL ORDER BY c.id`, [req.params.guestId]);
  await traVe(res, rows);
});

router.get('/chat/all', verifyToken, requireRole('admin', 'staff'), async (req, res) => {
  const [rows] = await db.query(`SELECT * FROM (${SELECT_CHAT} ORDER BY c.id DESC LIMIT 5000) t ORDER BY id`);
  res.json({ tinNhan: rows.map(gomTin), phien: await layPhien(null) });
});

// ---------- Gửi ----------
// Khách thành viên hoặc nhân viên gửi tin
router.post('/chat', verifyToken, async (req, res) => {
  const message = docNoiDung(req.body);
  const clientId = sachMa(req.body.client_id);

  if (req.user.role === 'customer') {
    if (guiNhieu.vuot(`u${req.user.id}`)) return res.status(429).json({ message: 'Gửi quá nhanh, vui lòng thử lại sau.' });
    await damBaoPhien(req.user.phone, req.user.id);
    await chenTin({ key: req.user.phone, clientId, customerId: req.user.id, loai: 'khach', message, hoTen: req.user.fullName, trangThai: 'MOI' });
    res.status(201).json({ message: 'Đã gửi!' });
    traLoiTuDong(req.user.phone); // chạy nền, không chờ
    return;
  }

  // Nhân viên / quản trị trả lời khách
  const key = maChat(req.body.chat_key);
  await kiemTraQuyenChat(req.user, key);
  let customerId = null;
  if (!GUEST_RE.test(key)) {
    const [u] = await db.query("SELECT id FROM users WHERE phone = ? AND role = 'customer'", [key]);
    if (!u.length) return res.status(404).json({ message: 'Không tìm thấy khách hàng' });
    customerId = u[0].id;
  }
  await damBaoPhien(key, customerId);
  await chenTin({ key, clientId, customerId, senderId: req.user.id, loai: 'admin', message, hoTen: `Nhân viên ${req.user.fullName}`, trangThai: 'DA_PHAN_HOI', daDoc: true });
  res.status(201).json({ message: 'Đã gửi!' });
});

// Khách vãng lai (chưa đăng nhập). Chỉ gửi được tin của KHÁCH – tin của trợ lý AI do máy chủ tự tạo.
router.post('/chat/guest', async (req, res) => {
  const key = String(req.body.guest_id || '');
  if (!GUEST_RE.test(key)) return res.status(400).json({ message: 'Mã khách không hợp lệ' });
  if (guiNhieu.vuot(req.ip) || guiNhieu.vuot(key)) return res.status(429).json({ message: 'Gửi quá nhanh, vui lòng thử lại sau.' });
  const message = docNoiDung(req.body);
  const [[s]] = await db.query('SELECT customer_id FROM chat_sessions WHERE chat_key = ?', [key]);
  if (s && s.customer_id) return res.status(400).json({ message: 'Mã khách không hợp lệ' });
  await damBaoPhien(key, null);
  await chenTin({ key, clientId: sachMa(req.body.client_id), customerId: null, loai: 'khach', message, hoTen: `Khách ${key}`, trangThai: 'MOI' });
  res.status(201).json({ message: 'Đã gửi!' });
  traLoiTuDong(key);
});

// ---------- Nhân viên quản lý cuộc chat ----------
const nhanVien = [verifyToken, requireRole('admin', 'staff')];

const capNhat = (sql) => async (req, res) => {
  const key = maChat(req.params.key);
  await kiemTraQuyenChat(req.user, key);
  await db.query(sql, [key]);
  res.json({ message: 'OK' });
};

router.put('/chat/:key/read', ...nhanVien, capNhat("UPDATE chat_messages SET is_read = 1 WHERE chat_key = ? AND loai = 'khach'"));
router.put('/chat/:key/answered', ...nhanVien, capNhat("UPDATE chat_messages SET trang_thai = 'DA_PHAN_HOI' WHERE chat_key = ? AND loai = 'khach'"));

router.put('/chat/:key/ai', ...nhanVien, async (req, res) => {
  const key = maChat(req.params.key);
  await kiemTraQuyenChat(req.user, key);
  await db.query('UPDATE chat_sessions SET ai_off = ? WHERE chat_key = ?', [req.body.bat ? 0 : 1, key]);
  res.json({ message: 'OK' });
});

router.delete('/chat/:key', ...nhanVien, async (req, res) => {
  const key = maChat(req.params.key);
  await kiemTraQuyenChat(req.user, key);
  await db.query('DELETE FROM chat_sessions WHERE chat_key = ?', [key]); // tin nhắn bị xóa theo (ON DELETE CASCADE)
  res.json({ message: 'Đã xóa' });
});

router.post('/chat/:key/claim', ...nhanVien, async (req, res) => {
  const key = maChat(req.params.key);
  await db.giaoDich(async (c) => {
    const [[s]] = await c.query(
      'SELECT s.staff_id, u.full_name, u.is_locked FROM chat_sessions s LEFT JOIN users u ON u.id = s.staff_id WHERE s.chat_key = ? FOR UPDATE', [key]);
    if (!s) throw new K.LoiNhap('Không tìm thấy cuộc chat', 404);
    if (s.staff_id && s.staff_id !== req.user.id && !s.is_locked) throw new K.LoiNhap(`${s.full_name} đã nhận cuộc chat này.`, 409);
    await c.query('UPDATE chat_sessions SET staff_id = ? WHERE chat_key = ?', [req.user.id, key]);
  });
  res.json({ message: 'Đã nhận' });
});

router.post('/chat/:key/release', ...nhanVien, async (req, res) => {
  const key = maChat(req.params.key);
  const [r] = await db.query('UPDATE chat_sessions SET staff_id = NULL WHERE chat_key = ? AND staff_id = ?', [key, req.user.id]);
  if (r.affectedRows === 0) return res.status(403).json({ message: 'Bạn không phụ trách cuộc chat này.' });
  res.json({ message: 'Đã trả' });
});

// Khách (thành viên hoặc vãng lai) báo đã xem tin của nhân viên
router.put('/chat/:key/seen', optionalAuth, async (req, res) => {
  const key = maChat(req.params.key);
  if (!GUEST_RE.test(key) && (!req.user || req.user.role !== 'customer' || req.user.phone !== key)) {
    return res.status(403).json({ message: 'Không có quyền' });
  }
  await db.query("UPDATE chat_messages SET khach_da_xem = 1 WHERE chat_key = ? AND loai = 'admin' AND khach_da_xem = 0", [key]);
  res.json({ message: 'OK' });
});

module.exports = router;
