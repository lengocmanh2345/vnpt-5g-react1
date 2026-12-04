const jwt = require('jsonwebtoken');
const db = require('../db');
const { jwtSecret } = require('../config');

const layToken = (req) => {
  const h = req.headers.authorization;
  return h && h.startsWith('Bearer ') ? h.slice(7) : null;
};

// Xác thực: kiểm tra chữ ký JWT VÀ đọc lại tài khoản trong CSDL.
// Vai trò lấy từ CSDL chứ không tin vào dữ liệu trình duyệt gửi lên, nên tài khoản bị khóa
// hoặc bị đổi vai trò sẽ mất quyền ngay, không phải chờ token hết hạn.
const verifyToken = async (req, res, next) => {
  const token = layToken(req);
  if (!token) return res.status(401).json({ message: 'Chưa đăng nhập' });
  let payload;
  try { payload = jwt.verify(token, jwtSecret); } catch { return res.status(401).json({ message: 'Phiên đăng nhập hết hạn hoặc không hợp lệ' }); }
  try {
    const [rows] = await db.query('SELECT id, username, phone, full_name, role, is_locked FROM users WHERE id = ?', [payload.id]);
    if (!rows.length) return res.status(401).json({ message: 'Tài khoản không tồn tại' });
    if (rows[0].is_locked) return res.status(403).json({ message: 'Tài khoản đã bị khóa' });
    const u = rows[0];
    req.user = { id: u.id, role: u.role, username: u.username || u.phone, phone: u.phone, fullName: u.full_name };
    next();
  } catch (e) { next(e); }
};

// Không bắt buộc đăng nhập (khách vãng lai), nhưng nếu có token hợp lệ thì gắn req.user
const optionalAuth = async (req, res, next) => {
  if (!layToken(req)) return next();
  return verifyToken(req, res, (err) => {
    if (err) return next(err);
    next();
  });
};

const requireRole = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) return res.status(403).json({ message: 'Không có quyền' });
  next();
};

module.exports = { verifyToken, optionalAuth, requireRole };
