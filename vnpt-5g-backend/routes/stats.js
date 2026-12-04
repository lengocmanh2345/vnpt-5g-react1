// Thống kê cho Dashboard – tính bằng truy vấn GROUP BY trực tiếp trên CSDL
const router = require('express').Router();
const db = require('../db');
const { verifyToken, requireRole } = require('../middleware/auth');
const K = require('../utils/kiemTra');

const NGAY = /^\d{4}-\d{2}-\d{2}$/;

// Điều kiện lọc theo ngày tạo (từ ngày ... đến hết ngày ...)
const locNgay = (tu, den, cot = 'r.created_at') => {
  const dk = [];
  const ts = [];
  if (tu) { if (!NGAY.test(tu)) throw new K.LoiNhap('Ngày bắt đầu không hợp lệ'); dk.push(`${cot} >= ?`); ts.push(tu); }
  if (den) { if (!NGAY.test(den)) throw new K.LoiNhap('Ngày kết thúc không hợp lệ'); dk.push(`${cot} < DATE_ADD(?, INTERVAL 1 DAY)`); ts.push(den); }
  return { where: dk.length ? dk.join(' AND ') : '1=1', ts };
};

router.get('/stats', verifyToken, requireRole('admin'), async (req, res) => {
  const { tu, den } = req.query;
  const { where, ts } = locNgay(tu, den);

  const [theoTrangThai] = await db.query(`SELECT r.status, COUNT(*) AS so FROM service_requests r WHERE ${where} GROUP BY r.status`, ts);
  const [theoLoai] = await db.query(`SELECT r.loai_yeu_cau, COUNT(*) AS so FROM service_requests r WHERE ${where} GROUP BY r.loai_yeu_cau`, ts);
  const [theoGoi] = await db.query(
    `SELECT p.name, COUNT(*) AS so FROM service_requests r JOIN service_packages p ON p.id = r.package_id
     WHERE ${where} AND r.loai_yeu_cau IN ('DANG_KY','DOI_GOI') GROUP BY p.id, p.name ORDER BY so DESC`, ts);
  const [[{ chuaPhanCong }]] = await db.query(
    `SELECT COUNT(*) AS chuaPhanCong FROM service_requests r WHERE ${where} AND r.staff_id IS NULL AND r.status NOT IN ('HOAN_TAT','TU_CHOI','DA_HUY')`, ts);
  const [theoNgay] = await db.query(
    `SELECT DATE_FORMAT(r.created_at, '%Y-%m-%d') AS ngay, COUNT(*) AS so FROM service_requests r WHERE ${where} GROUP BY ngay ORDER BY ngay`, ts);
  const [nhanVien] = await db.query(
    `SELECT s.username, s.full_name, s.is_locked,
            COALESCE(SUM(r.status NOT IN ('HOAN_TAT','TU_CHOI','DA_HUY')), 0) AS dang_xu_ly,
            COALESCE(SUM(r.status = 'HOAN_TAT'), 0) AS hoan_tat,
            COALESCE(SUM(r.status = 'TU_CHOI'), 0)  AS tu_choi
     FROM users s LEFT JOIN service_requests r ON r.staff_id = s.id AND ${where}
     WHERE s.role = 'staff' GROUP BY s.id, s.username, s.full_name, s.is_locked ORDER BY s.id`, ts);
  const [[{ chatCho }]] = await db.query(
    "SELECT COUNT(DISTINCT chat_key) AS chatCho FROM chat_messages WHERE loai = 'khach' AND trang_thai = 'MOI'");

  const demTrangThai = Object.fromEntries(theoTrangThai.map((r) => [r.status, Number(r.so)]));
  const demLoai = { DANG_KY: 0, DOI_GOI: 0, NGUNG_DV: 0, BAO_SU_CO: 0 };
  theoLoai.forEach((r) => { demLoai[r.loai_yeu_cau] = Number(r.so); });

  res.json({
    tong: Object.values(demTrangThai).reduce((a, b) => a + b, 0),
    demTrangThai,
    demLoai,
    goiCuoc: theoGoi.map((r) => [r.name, Number(r.so)]),
    chuaPhanCong: Number(chuaPhanCong),
    chatCho: Number(chatCho),
    theoNgay: theoNgay.map((r) => ({ ngay: r.ngay, so: Number(r.so) })),
    nhanVien: nhanVien.map((r) => ({
      taiKhoan: r.username, hoTen: r.full_name, biKhoa: !!r.is_locked,
      dangXuLy: Number(r.dang_xu_ly), hoanTat: Number(r.hoan_tat), tuChoi: Number(r.tu_choi),
    })),
  });
});

module.exports = router;
