-- =====================================================================
--  Dữ liệu thử nghiệm (dữ liệu GIẢ LẬP, không phải khách hàng thật)
--  Chạy sau schema.sql:  mysql -u root -p vnpt_5g_db < database/seed.sql
--
--  Tài khoản demo (mật khẩu đã băm bcrypt trong CSDL):
--    admin            / Admin@123      (quản trị viên)
--    nv01, nv02       / Nhanvien@123   (nhân viên)
--    0912000001..04   / Khach@123      (khách hàng)
-- =====================================================================
SET NAMES utf8mb4;
USE vnpt_5g_db;

SET @pw_admin = '$2b$10$MIyZiZt8FLAzFHq9AYlE1.5t1QbBg/qLXRGXYS8EEcpwNjhG839zW';
SET @pw_nv    = '$2b$10$XBRJyJTALvA9HIg9Bw.ki.lRgWNBDVWrPp29ao4.hhdd6KjQV/xt2';
SET @pw_kh    = '$2b$10$t3FDrx/29ryp4VAzo3do8.ZcJGybg1J2yxkuEkaGjkFGVhxrC70Ka';

INSERT INTO users (id, username, phone, password, full_name, role) VALUES
  (1, 'admin', NULL, @pw_admin, 'Quản trị viên', 'admin'),
  (2, 'nv01',  NULL, @pw_nv,    'Nguyễn Văn An', 'staff'),
  (3, 'nv02',  NULL, @pw_nv,    'Trần Thị Bình', 'staff'),
  (4, NULL, '0912000001', @pw_kh, 'Lê Văn Cường', 'customer'),
  (5, NULL, '0912000002', @pw_kh, 'Phạm Thị Dung', 'customer'),
  (6, NULL, '0912000003', @pw_kh, 'Hoàng Minh Đức', 'customer'),
  (7, NULL, '0912000004', @pw_kh, 'Công ty TNHH Hải Phòng Số', 'customer');

INSERT INTO customers (user_id, address, cccd) VALUES
  (4, '12 Trần Thành Ngọ, Kiến An, Hải Phòng', '031090000001'),
  (5, '45 Phan Đăng Lưu, Kiến An, Hải Phòng',  '031090000002'),
  (6, '7 Lê Duẩn, Kiến An, Hải Phòng',         '031090000003'),
  (7, '88 Trường Chinh, Kiến An, Hải Phòng',   NULL);

INSERT INTO service_packages (id, name, price, speed, data_limit, customer_type) VALUES
  (1, 'Combo 5G Siêu Tốc',     250000, '500 Mbps', 'Không giới hạn', 'CA_NHAN'),
  (2, '5G Gia Đình',           180000, '300 Mbps', '1TB',            'CA_NHAN'),
  (3, '5G Doanh Nghiệp',       500000, '1 Gbps',   'Không giới hạn', 'TO_CHUC'),
  (4, '5G Sinh Viên',          180000, '200 Mbps', '500GB',          'CA_NHAN'),
  (5, '5G Giải Trí',           220000, '400 Mbps', '800GB',          'CA_NHAN'),
  (6, '5G Cao Cấp',            350000, '800 Mbps', 'Không giới hạn', 'CA_NHAN'),
  (7, '5G Văn Phòng',          300000, '500 Mbps', '2TB',            'TO_CHUC'),
  (8, '5G Hộ Kinh Doanh',      280000, '400 Mbps', '1.5TB',          'TO_CHUC'),
  (9, '5G Doanh Nghiệp Plus',  480000, '900 Mbps', 'Không giới hạn', 'TO_CHUC');

-- Yêu cầu ở nhiều trạng thái, rải trong 2 tháng gần nhất để thử thống kê
INSERT INTO service_requests (id, customer_id, package_id, loai_yeu_cau, status, staff_id, dia_chi, cccd, note, staff_note, created_at) VALUES
  (1, 4, 1, 'DANG_KY', 'HOAN_TAT',   2, '12 Trần Thành Ngọ, Kiến An, Hải Phòng', '031090000001', 'Lắp buổi sáng', 'Đã lắp đặt xong', NOW() - INTERVAL 55 DAY),
  (2, 5, 2, 'DANG_KY', 'HOAN_TAT',   3, '45 Phan Đăng Lưu, Kiến An, Hải Phòng',  '031090000002', NULL, 'Đã kích hoạt', NOW() - INTERVAL 40 DAY),
  (3, 6, 4, 'DANG_KY', 'DA_LIEN_HE', 2, '7 Lê Duẩn, Kiến An, Hải Phòng',         '031090000003', NULL, 'Đã gọi xác nhận địa chỉ', NOW() - INTERVAL 10 DAY),
  (4, 7, 3, 'DANG_KY', 'CHO_XU_LY',  NULL, '88 Trường Chinh, Kiến An, Hải Phòng', NULL, 'Cần xuất hóa đơn VAT', NULL, NOW() - INTERVAL 2 DAY),
  (5, 6, 6, 'DANG_KY', 'TU_CHOI',    3, '7 Lê Duẩn, Kiến An, Hải Phòng',         '031090000003', NULL, 'Khu vực chưa phủ sóng 5G', NOW() - INTERVAL 30 DAY),
  (6, 5, 5, 'DANG_KY', 'DA_HUY',     NULL, '45 Phan Đăng Lưu, Kiến An, Hải Phòng', '031090000002', NULL, NULL, NOW() - INTERVAL 20 DAY);

INSERT INTO service_requests (id, customer_id, package_id, loai_yeu_cau, thue_bao_id, status, staff_id, noi_dung_khach, created_at) VALUES
  (7, 4, 6, 'DOI_GOI',   1, 'DA_DUYET',  2, 'Muốn nâng lên gói cao cấp', NOW() - INTERVAL 5 DAY),
  (8, 5, 2, 'BAO_SU_CO', 2, 'CHO_XU_LY', NULL, 'Mạng chập chờn buổi tối', NOW() - INTERVAL 1 DAY);

INSERT INTO appointments (request_id, appointment_date, note) VALUES
  (1, NOW() - INTERVAL 53 DAY, 'Kỹ thuật viên đến lúc 9h'),
  (2, NOW() - INTERVAL 38 DAY, NULL);

INSERT INTO request_logs (request_id, user_id, hanh_dong, noi_dung, nguoi_thuc_hien, created_at) VALUES
  (1, 4, 'TAO_MOI', NULL, '0912000001', NOW() - INTERVAL 55 DAY),
  (1, 1, 'PHAN_CONG', 'Phân công cho Nguyễn Văn An', 'admin', NOW() - INTERVAL 55 DAY),
  (1, 2, 'DOI_TRANG_THAI', 'CHO_XU_LY → DA_LIEN_HE', 'nv01', NOW() - INTERVAL 54 DAY),
  (1, 2, 'HEN_LICH', 'Lịch hẹn lắp đặt', 'nv01', NOW() - INTERVAL 54 DAY),
  (1, 2, 'DOI_TRANG_THAI', 'DA_LIEN_HE → DA_DUYET', 'nv01', NOW() - INTERVAL 53 DAY),
  (1, 2, 'DOI_TRANG_THAI', 'DA_DUYET → HOAN_TAT: Đã lắp đặt xong', 'nv01', NOW() - INTERVAL 53 DAY),
  (2, 5, 'TAO_MOI', NULL, '0912000002', NOW() - INTERVAL 40 DAY),
  (2, 1, 'PHAN_CONG', 'Phân công cho Trần Thị Bình', 'admin', NOW() - INTERVAL 40 DAY),
  (2, 3, 'DOI_TRANG_THAI', 'CHO_XU_LY → DA_DUYET', 'nv02', NOW() - INTERVAL 39 DAY),
  (2, 3, 'DOI_TRANG_THAI', 'DA_DUYET → HOAN_TAT: Đã kích hoạt', 'nv02', NOW() - INTERVAL 38 DAY),
  (3, 6, 'TAO_MOI', NULL, '0912000003', NOW() - INTERVAL 10 DAY),
  (3, 1, 'PHAN_CONG', 'Phân công cho Nguyễn Văn An', 'admin', NOW() - INTERVAL 10 DAY),
  (3, 2, 'DOI_TRANG_THAI', 'CHO_XU_LY → DA_LIEN_HE: Đã gọi xác nhận địa chỉ', 'nv01', NOW() - INTERVAL 9 DAY),
  (4, 7, 'TAO_MOI', NULL, '0912000004', NOW() - INTERVAL 2 DAY),
  (5, 6, 'TAO_MOI', NULL, '0912000003', NOW() - INTERVAL 30 DAY),
  (5, 3, 'DOI_TRANG_THAI', 'CHO_XU_LY → TU_CHOI: Khu vực chưa phủ sóng 5G', 'nv02', NOW() - INTERVAL 29 DAY),
  (6, 5, 'TAO_MOI', NULL, '0912000002', NOW() - INTERVAL 20 DAY),
  (6, 5, 'HUY', NULL, '0912000002', NOW() - INTERVAL 19 DAY),
  (7, 4, 'TAO_MOI', NULL, '0912000001', NOW() - INTERVAL 5 DAY),
  (7, 2, 'DOI_TRANG_THAI', 'CHO_XU_LY → DA_DUYET', 'nv01', NOW() - INTERVAL 4 DAY),
  (8, 5, 'TAO_MOI', NULL, '0912000002', NOW() - INTERVAL 1 DAY);

INSERT INTO notifications (user_id, request_id, loai, tieu_de, noi_dung, created_at) VALUES
  (4, 1, 'HOAN_TAT',   'Yêu cầu YC0001 đã hoàn tất', 'Đã lắp đặt xong', NOW() - INTERVAL 53 DAY),
  (6, 3, 'DA_LIEN_HE', 'Nhân viên đã liên hệ về yêu cầu YC0003', 'Đã gọi xác nhận địa chỉ', NOW() - INTERVAL 9 DAY),
  (4, 7, 'DA_DUYET',   'Yêu cầu YC0007 đã được duyệt', NULL, NOW() - INTERVAL 4 DAY);

INSERT INTO chat_sessions (chat_key, customer_id) VALUES ('0912000003', 6), ('GUEST-1A2B3C4D', NULL);
INSERT INTO chat_messages (chat_key, customer_id, loai, message, ho_ten, trang_thai, created_at) VALUES
  ('0912000003', 6, 'khach', 'Cho mình hỏi gói 5G Sinh Viên có cần chứng minh là sinh viên không?', 'Hoàng Minh Đức', 'MOI', NOW() - INTERVAL 3 HOUR),
  ('GUEST-1A2B3C4D', NULL, 'khach', 'Gói nào rẻ nhất cho hộ gia đình?', 'Khách GUEST-1A2B3C4D', 'MOI', NOW() - INTERVAL 1 HOUR);
