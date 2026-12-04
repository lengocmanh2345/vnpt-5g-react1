// Thông báo của người đang đăng nhập (sinh ra khi yêu cầu đổi trạng thái / được hẹn lịch)
const router = require('express').Router();
const db = require('../db');
const { verifyToken } = require('../middleware/auth');

router.get('/notifications', verifyToken, async (req, res) => {
  const [rows] = await db.query(
    `SELECT n.id, n.request_id, n.loai, n.tieu_de, n.noi_dung, n.is_read, n.created_at, r.loai_yeu_cau
     FROM notifications n LEFT JOIN service_requests r ON r.id = n.request_id
     WHERE n.user_id = ? ORDER BY n.id DESC LIMIT 100`, [req.user.id]);
  res.json(rows.map((n) => ({
    id: n.id, loai: n.loai, loaiYeuCau: n.loai_yeu_cau, tieuDe: n.tieu_de, ghiChu: n.noi_dung || '',
    maYeuCau: n.request_id ? `YC${String(n.request_id).padStart(4, '0')}` : null,
    thoiGian: new Date(n.created_at).toISOString(), daDoc: !!n.is_read,
  })));
});

// Đánh dấu đã đọc: gửi { ids: [...] } hoặc không gửi gì để đánh dấu tất cả
router.patch('/notifications/read', verifyToken, async (req, res) => {
  const ids = Array.isArray(req.body.ids) ? req.body.ids.map(Number).filter(Number.isInteger) : null;
  if (ids && !ids.length) return res.json({ message: 'OK' });
  if (ids) await db.query('UPDATE notifications SET is_read = 1 WHERE user_id = ? AND id IN (?)', [req.user.id, ids]);
  else await db.query('UPDATE notifications SET is_read = 1 WHERE user_id = ?', [req.user.id]);
  res.json({ message: 'OK' });
});

module.exports = router;
