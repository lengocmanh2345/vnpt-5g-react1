// Yêu cầu dịch vụ: tạo – phân công – xử lý – hẹn lịch – bổ sung – hủy
const router = require('express').Router();
const db = require('../db');
const { verifyToken, requireRole } = require('../middleware/auth');
const K = require('../utils/kiemTra');

const LOAI = ['DANG_KY', 'DOI_GOI', 'NGUNG_DV', 'BAO_SU_CO'];
const KET_THUC = ['HOAN_TAT', 'TU_CHOI', 'DA_HUY'];

// Quy tắc chuyển trạng thái do nhân viên/quản trị thực hiện.
// (Khách chỉ được: CHO_XU_LY → DA_HUY, và gửi bổ sung để CAN_BO_SUNG quay về trạng thái trước.)
const CHUYEN_TIEP = {
  CHO_XU_LY: ['DA_LIEN_HE', 'CAN_BO_SUNG', 'TU_CHOI'],
  DA_LIEN_HE: ['DA_DUYET', 'CAN_BO_SUNG', 'TU_CHOI'],
  DA_DUYET: ['HOAN_TAT'],
  CAN_BO_SUNG: ['TU_CHOI'],
};
const CAN_GHI_CHU = ['TU_CHOI', 'CAN_BO_SUNG'];

const TIEU_DE_THONG_BAO = {
  DA_LIEN_HE: (ma, suCo) => (suCo ? `Sự cố ${ma} đang được khắc phục` : `Nhân viên đã liên hệ về yêu cầu ${ma}`),
  CAN_BO_SUNG: (ma) => `Yêu cầu ${ma} cần bạn bổ sung thông tin`,
  DA_DUYET: (ma) => `Yêu cầu ${ma} đã được duyệt`,
  HOAN_TAT: (ma, suCo) => (suCo ? `Sự cố ${ma} đã được khắc phục` : `Yêu cầu ${ma} đã hoàn tất`),
  TU_CHOI: (ma) => `Yêu cầu ${ma} bị từ chối`,
};

const maYC = (id) => `YC${String(id).padStart(4, '0')}`;
const p2 = (n) => String(n).padStart(2, '0');
const dmy = (d) => { d = new Date(d); return `${p2(d.getDate())}/${p2(d.getMonth() + 1)}/${d.getFullYear()}`; };
const hm = (d) => `${p2(d.getHours())}:${p2(d.getMinutes())} ${dmy(d)}`;

const ghiLog = (c, requestId, user, hanhDong, noiDung) =>
  c.query('INSERT INTO request_logs (request_id, user_id, hanh_dong, noi_dung, nguoi_thuc_hien) VALUES (?, ?, ?, ?, ?)',
    [requestId, user.id, hanhDong, noiDung || null, user.username]);

const thongBao = (c, userId, requestId, loai, tieuDe, noiDung) =>
  c.query('INSERT INTO notifications (user_id, request_id, loai, tieu_de, noi_dung) VALUES (?, ?, ?, ?, ?)',
    [userId, requestId, loai, tieuDe, noiDung || null]);

const SELECT_YC = `
  SELECT r.id, r.customer_id, r.package_id, r.status, r.prev_status, r.created_at, r.note, r.loai_yeu_cau,
         r.noi_dung_khach, r.staff_note, r.dia_chi, r.cccd, r.thue_bao_id, r.staff_id,
         u.full_name AS customer_name, u.phone AS customer_phone,
         p.name AS package_name, p.price AS price,
         s.full_name AS staff_name, s.username AS staff_username,
         a.appointment_date, a.note AS appointment_note,
         -- Gói đang dùng trước khi đổi: lần đổi gói hoàn tất gần nhất trước đó, nếu không có thì gói đăng ký ban đầu
         CASE WHEN r.loai_yeu_cau = 'DOI_GOI' THEN COALESCE(
           (SELECT p2.name FROM service_requests d JOIN service_packages p2 ON p2.id = d.package_id
            WHERE d.thue_bao_id = r.thue_bao_id AND d.loai_yeu_cau = 'DOI_GOI' AND d.status = 'HOAN_TAT' AND d.id < r.id
            ORDER BY d.id DESC LIMIT 1),
           (SELECT p3.name FROM service_requests g JOIN service_packages p3 ON p3.id = g.package_id WHERE g.id = r.thue_bao_id)
         ) END AS goi_cu
  FROM service_requests r
  JOIN users u ON r.customer_id = u.id
  JOIN service_packages p ON r.package_id = p.id
  LEFT JOIN users s ON r.staff_id = s.id
  LEFT JOIN appointments a ON a.request_id = r.id`;

// Chuyển dòng SQL thành đối tượng đúng dạng giao diện React đang dùng
const gomYeuCau = async (rows) => {
  if (!rows.length) return [];
  const ids = rows.map((r) => r.id);
  const [logs] = await db.query('SELECT request_id, hanh_dong, noi_dung, nguoi_thuc_hien, created_at FROM request_logs WHERE request_id IN (?) ORDER BY id', [ids]);
  const [sups] = await db.query('SELECT * FROM request_supplements WHERE request_id IN (?)', [ids]);
  return rows.map((r) => {
    const sup = sups.find((s) => s.request_id === r.id);
    return {
      id: r.id, maYeuCau: maYC(r.id), customerId: r.customer_id,
      hoTen: r.customer_name, sdt: r.customer_phone, diaChi: r.dia_chi, cccd: r.cccd,
      goiId: r.package_id, tenGoi: r.package_name, giaTien: r.price, goiCu: r.goi_cu,
      loaiYeuCau: r.loai_yeu_cau,
      thueBaoId: r.loai_yeu_cau === 'DANG_KY' ? r.id : r.thue_bao_id,
      trangThai: r.status, trangThaiTruoc: r.prev_status,
      ghiChu: r.staff_note, ghiChuKhach: r.note, noiDungKhach: r.noi_dung_khach,
      ngayTao: dmy(r.created_at), taoLuc: new Date(r.created_at).toISOString(),
      phanCong: r.staff_id ? { id: r.staff_id, taiKhoan: r.staff_username, hoTen: r.staff_name } : null,
      lichHen: r.appointment_date ? { thoiGian: new Date(r.appointment_date).toISOString(), ghiChu: r.appointment_note } : null,
      boSung: sup ? { lyDo: sup.ly_do, noiDung: sup.noi_dung, traLoi: sup.noi_dung, daBoSung: !!sup.noi_dung } : null,
      lichSu: logs.filter((l) => l.request_id === r.id).map((l) => ({
        hanhDong: l.hanh_dong, noiDung: l.noi_dung, nguoi: l.nguoi_thuc_hien, thoiGian: new Date(l.created_at).toISOString(),
      })),
    };
  });
};

// Đọc yêu cầu và khóa dòng (FOR UPDATE) để hai người không sửa cùng lúc
const docKhoa = async (c, id) => {
  const [rows] = await c.query('SELECT * FROM service_requests WHERE id = ? FOR UPDATE', [id]);
  if (!rows.length) throw new K.LoiNhap('Không tìm thấy yêu cầu', 404);
  return rows[0];
};

// Nhân viên chỉ thao tác trên yêu cầu được phân công cho mình
const kiemTraPhuTrach = (user, yc) => {
  if (user.role === 'staff' && yc.staff_id !== user.id) throw new K.LoiNhap('Yêu cầu này chưa được phân công cho bạn.', 403);
};

// ---------------- KHÁCH HÀNG TẠO YÊU CẦU ----------------
router.post('/requests', verifyToken, requireRole('customer'), async (req, res) => {
  const loai = K.motTrong(req.body.loai_yeu_cau || 'DANG_KY', LOAI, 'Loại yêu cầu');
  const note = K.chuoi(req.body.note, 'ghi chú', { batBuoc: false, toiDa: 500 });
  const noiDung = K.chuoi(req.body.noi_dung_khach, 'nội dung', { batBuoc: ['NGUNG_DV', 'BAO_SU_CO'].includes(loai), toiDa: 2000 });
  const khach = req.user.id;

  const ketQua = await db.giaoDich(async (c) => {
    let goi = null;
    let thueBao = null;
    let diaChi = null;
    let cccd = null;

    if (loai === 'DANG_KY') {
      goi = K.soNguyenDuong(req.body.package_id, 'Gói cước');
      const [[hs]] = await c.query('SELECT address, cccd FROM customers WHERE user_id = ?', [khach]);
      diaChi = K.chuoi(req.body.dia_chi ?? hs?.address, 'địa chỉ lắp đặt');
      cccd = K.cccd(req.body.cccd ?? hs?.cccd);
      const [dangMo] = await c.query(
        `SELECT id FROM service_requests WHERE customer_id = ? AND package_id = ? AND loai_yeu_cau = 'DANG_KY'
         AND status NOT IN ('HOAN_TAT','TU_CHOI','DA_HUY')`, [khach, goi]);
      if (dangMo.length) throw new K.LoiNhap(`Bạn đã có yêu cầu ${maYC(dangMo[0].id)} đăng ký gói này đang được xử lý.`, 409);
    } else {
      // Đổi gói / ngừng / báo sự cố: phải gắn với thuê bao đang dùng của CHÍNH khách này
      thueBao = K.soNguyenDuong(req.body.thue_bao_id, 'Thuê bao');
      const [tb] = await c.query(
        `SELECT package_id, dia_chi, cccd FROM service_requests
         WHERE id = ? AND customer_id = ? AND loai_yeu_cau = 'DANG_KY' AND status = 'HOAN_TAT'`, [thueBao, khach]);
      if (!tb.length) throw new K.LoiNhap('Không tìm thấy dịch vụ đang sử dụng.');
      const [daNgung] = await c.query(
        "SELECT id FROM service_requests WHERE thue_bao_id = ? AND loai_yeu_cau = 'NGUNG_DV' AND status = 'HOAN_TAT'", [thueBao]);
      if (daNgung.length) throw new K.LoiNhap('Dịch vụ này đã ngừng.');
      const [dangMo] = await c.query(
        "SELECT id FROM service_requests WHERE thue_bao_id = ? AND status NOT IN ('HOAN_TAT','TU_CHOI','DA_HUY')", [thueBao]);
      if (dangMo.length) throw new K.LoiNhap(`Dịch vụ này đang có yêu cầu ${maYC(dangMo[0].id)} chưa xử lý xong.`, 409);
      // Gói hiện tại = gói của lần đổi gói hoàn tất gần nhất, nếu không có thì gói đăng ký ban đầu
      const [[doiGanNhat]] = await c.query(
        "SELECT package_id FROM service_requests WHERE thue_bao_id = ? AND loai_yeu_cau = 'DOI_GOI' AND status = 'HOAN_TAT' ORDER BY id DESC LIMIT 1", [thueBao]);
      const goiHienTai = doiGanNhat ? doiGanNhat.package_id : tb[0].package_id;
      if (loai === 'DOI_GOI') {
        goi = K.soNguyenDuong(req.body.package_id, 'Gói cước mới');
        if (goi === goiHienTai) throw new K.LoiNhap('Gói mới phải khác gói đang dùng.');
      } else {
        goi = goiHienTai;
      }
      diaChi = tb[0].dia_chi;
      cccd = tb[0].cccd;
    }

    if (loai === 'DANG_KY' || loai === 'DOI_GOI') {
      const [pk] = await c.query("SELECT id FROM service_packages WHERE id = ? AND status = 'active'", [goi]);
      if (!pk.length) throw new K.LoiNhap('Gói cước không tồn tại hoặc đã ngừng kinh doanh.');
    }

    const [r] = await c.query(
      `INSERT INTO service_requests (customer_id, package_id, loai_yeu_cau, status, thue_bao_id, note, noi_dung_khach, dia_chi, cccd)
       VALUES (?, ?, ?, 'CHO_XU_LY', ?, ?, ?, ?, ?)`,
      [khach, goi, loai, thueBao, note, noiDung, diaChi, cccd]);
    await ghiLog(c, r.insertId, req.user, 'TAO_MOI', null);
    return r.insertId;
  });

  res.status(201).json({ message: 'Gửi yêu cầu thành công!', id: ketQua, maYeuCau: maYC(ketQua) });
});

// ---------------- DANH SÁCH ----------------
// Quản trị xem tất cả; nhân viên chỉ xem yêu cầu được phân công cho mình
router.get('/requests', verifyToken, requireRole('admin', 'staff'), async (req, res) => {
  const [rows] = req.user.role === 'admin'
    ? await db.query(`${SELECT_YC} ORDER BY r.created_at DESC`)
    : await db.query(`${SELECT_YC} WHERE r.staff_id = ? ORDER BY r.created_at DESC`, [req.user.id]);
  res.json(await gomYeuCau(rows));
});

router.get('/requests/mine', verifyToken, requireRole('customer'), async (req, res) => {
  const [rows] = await db.query(`${SELECT_YC} WHERE r.customer_id = ? ORDER BY r.created_at DESC`, [req.user.id]);
  res.json(await gomYeuCau(rows));
});

router.get('/requests/:id', verifyToken, async (req, res) => {
  const id = K.soNguyenDuong(req.params.id, 'Mã yêu cầu');
  const [rows] = await db.query(`${SELECT_YC} WHERE r.id = ?`, [id]);
  if (!rows.length) return res.status(404).json({ message: 'Không tìm thấy yêu cầu' });
  const r = rows[0];
  const duocXem = req.user.role === 'admin'
    || (req.user.role === 'staff' && r.staff_id === req.user.id)
    || (req.user.role === 'customer' && r.customer_id === req.user.id);
  if (!duocXem) return res.status(403).json({ message: 'Không có quyền xem yêu cầu này' });
  res.json((await gomYeuCau(rows))[0]);
});

// ---------------- PHÂN CÔNG (quản trị) ----------------
router.patch('/requests/:id/assign', verifyToken, requireRole('admin'), async (req, res) => {
  const id = K.soNguyenDuong(req.params.id, 'Mã yêu cầu');
  await db.giaoDich(async (c) => {
    const yc = await docKhoa(c, id);
    if (KET_THUC.includes(yc.status)) throw new K.LoiNhap('Yêu cầu đã kết thúc, không thể phân công.');
    const [nv] = req.body.staff_id
      ? await c.query("SELECT id, full_name FROM users WHERE id = ? AND role = 'staff' AND is_locked = 0", [req.body.staff_id])
      : await c.query("SELECT id, full_name FROM users WHERE username = ? AND role = 'staff' AND is_locked = 0", [String(req.body.staff_username || '')]);
    if (!nv.length) throw new K.LoiNhap('Nhân viên không tồn tại hoặc đã bị khóa.');
    await c.query('UPDATE service_requests SET staff_id = ? WHERE id = ?', [nv[0].id, id]);
    await ghiLog(c, id, req.user, 'PHAN_CONG', `Phân công cho ${nv[0].full_name}`);
  });
  res.json({ message: 'Phân công thành công' });
});

// ---------------- ĐỔI TRẠNG THÁI (nhân viên được phân công / quản trị) ----------------
router.patch('/requests/:id/status', verifyToken, requireRole('admin', 'staff'), async (req, res) => {
  const id = K.soNguyenDuong(req.params.id, 'Mã yêu cầu');
  const moi = String(req.body.status || '');
  const ghiChu = K.chuoi(req.body.staff_note, 'phản hồi cho khách', { batBuoc: CAN_GHI_CHU.includes(moi), toiDa: 500 });

  await db.giaoDich(async (c) => {
    const yc = await docKhoa(c, id);
    kiemTraPhuTrach(req.user, yc);
    if (KET_THUC.includes(yc.status)) throw new K.LoiNhap('Yêu cầu đã kết thúc, không thể đổi trạng thái.');
    if (!yc.staff_id) throw new K.LoiNhap('Yêu cầu chưa được phân công nhân viên.');
    if (!(CHUYEN_TIEP[yc.status] || []).includes(moi)) {
      throw new K.LoiNhap(`Không thể chuyển từ ${yc.status} sang ${moi || '(trống)'}.`);
    }
    if (moi === 'HOAN_TAT' && yc.loai_yeu_cau === 'DANG_KY') {
      const [h] = await c.query('SELECT id FROM appointments WHERE request_id = ?', [id]);
      if (!h.length) throw new K.LoiNhap('Cần hẹn lịch lắp đặt trước khi hoàn tất.');
    }
    if (moi === 'HOAN_TAT' && yc.loai_yeu_cau === 'DOI_GOI') {
      const [pk] = await c.query("SELECT id FROM service_packages WHERE id = ? AND status = 'active'", [yc.package_id]);
      if (!pk.length) throw new K.LoiNhap('Gói mới đã ngừng kinh doanh, không thể hoàn tất đổi gói.');
    }

    const truoc = moi === 'CAN_BO_SUNG' ? yc.status : null;
    await c.query('UPDATE service_requests SET status = ?, staff_note = COALESCE(?, staff_note), prev_status = COALESCE(?, prev_status) WHERE id = ?',
      [moi, ghiChu, truoc, id]);
    if (moi === 'CAN_BO_SUNG') {
      await c.query(
        'INSERT INTO request_supplements (request_id, ly_do, noi_dung) VALUES (?, ?, NULL) ON DUPLICATE KEY UPDATE ly_do = VALUES(ly_do), noi_dung = NULL',
        [id, ghiChu]);
    }
    await ghiLog(c, id, req.user, 'DOI_TRANG_THAI', `${yc.status} → ${moi}${ghiChu ? `: ${ghiChu}` : ''}`);
    await thongBao(c, yc.customer_id, id, moi, TIEU_DE_THONG_BAO[moi](maYC(id), yc.loai_yeu_cau === 'BAO_SU_CO'), ghiChu);
  });
  res.json({ message: 'Cập nhật trạng thái thành công!' });
});

// ---------------- HẸN LỊCH ----------------
router.post('/requests/:id/appointment', verifyToken, requireRole('admin', 'staff'), async (req, res) => {
  const id = K.soNguyenDuong(req.params.id, 'Mã yêu cầu');
  const d = new Date(req.body.appointment_date);
  if (Number.isNaN(d.getTime())) throw new K.LoiNhap('Thời gian hẹn không hợp lệ.');
  if (d.getTime() < Date.now() - 5 * 60 * 1000) throw new K.LoiNhap('Thời gian hẹn phải ở tương lai.');
  const ghiChu = K.chuoi(req.body.note, 'ghi chú', { batBuoc: false, toiDa: 500 });

  await db.giaoDich(async (c) => {
    const yc = await docKhoa(c, id);
    kiemTraPhuTrach(req.user, yc);
    if (!['DANG_KY', 'BAO_SU_CO'].includes(yc.loai_yeu_cau)) throw new K.LoiNhap('Loại yêu cầu này không cần hẹn lịch.');
    if (yc.status !== 'DA_DUYET') throw new K.LoiNhap('Chỉ hẹn lịch khi yêu cầu đã được duyệt.');
    await c.query(
      'INSERT INTO appointments (request_id, appointment_date, note) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE appointment_date = VALUES(appointment_date), note = VALUES(note)',
      [id, d, ghiChu]);
    await ghiLog(c, id, req.user, 'HEN_LICH', hm(d));
    const suCo = yc.loai_yeu_cau === 'BAO_SU_CO';
    await thongBao(c, yc.customer_id, id, 'HEN_LICH',
      suCo ? `Kỹ thuật viên đã hẹn lịch cho ${maYC(id)}` : `Bạn có lịch lắp đặt cho ${maYC(id)}`, hm(d));
  });
  res.json({ message: 'Đã lưu lịch hẹn thành công!' });
});

// ---------------- KHÁCH BỔ SUNG HỒ SƠ ----------------
router.post('/requests/:id/supplement', verifyToken, requireRole('customer'), async (req, res) => {
  const id = K.soNguyenDuong(req.params.id, 'Mã yêu cầu');
  const noiDung = K.chuoi(req.body.noi_dung, 'nội dung bổ sung', { toiDa: 2000 });
  // Khách có thể sửa luôn địa chỉ lắp đặt / CCCD của yêu cầu khi bổ sung
  const diaChi = K.chuoi(req.body.dia_chi, 'địa chỉ', { batBuoc: false });
  const cccd = K.cccd(req.body.cccd);
  await db.giaoDich(async (c) => {
    const yc = await docKhoa(c, id);
    if (yc.customer_id !== req.user.id) throw new K.LoiNhap('Không tìm thấy yêu cầu', 404);
    if (yc.status !== 'CAN_BO_SUNG') throw new K.LoiNhap('Yêu cầu này không cần bổ sung.');
    await c.query('UPDATE request_supplements SET noi_dung = ? WHERE request_id = ?', [noiDung, id]);
    await c.query('UPDATE service_requests SET status = ?, dia_chi = COALESCE(?, dia_chi), cccd = COALESCE(?, cccd) WHERE id = ?',
      [yc.prev_status || 'CHO_XU_LY', diaChi, cccd, id]);
    await ghiLog(c, id, req.user, 'GUI_BO_SUNG', noiDung);
  });
  res.json({ message: 'Đã gửi bổ sung.' });
});

// ---------------- KHÁCH HỦY ----------------
router.patch('/requests/:id/cancel', verifyToken, requireRole('customer'), async (req, res) => {
  const id = K.soNguyenDuong(req.params.id, 'Mã yêu cầu');
  await db.giaoDich(async (c) => {
    const yc = await docKhoa(c, id);
    if (yc.customer_id !== req.user.id) throw new K.LoiNhap('Không tìm thấy yêu cầu', 404);
    if (yc.status !== 'CHO_XU_LY') throw new K.LoiNhap('Chỉ hủy được yêu cầu đang chờ xử lý.');
    await c.query("UPDATE service_requests SET status = 'DA_HUY' WHERE id = ?", [id]);
    await ghiLog(c, id, req.user, 'HUY', null);
  });
  res.json({ message: 'Đã hủy yêu cầu.' });
});

module.exports = router;
