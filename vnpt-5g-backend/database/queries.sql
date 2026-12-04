-- =====================================================================
--  Truy vấn mẫu minh họa CRUD, JOIN, GROUP BY, thống kê
--  (các truy vấn này cũng là truy vấn backend dùng ở /api/stats)
--  mysql -u root -p vnpt_5g_db < database/queries.sql
-- =====================================================================
SET NAMES utf8mb4;
USE vnpt_5g_db;

-- 1. CRUD gói cước
INSERT INTO service_packages (name, price, speed, data_limit, customer_type) VALUES ('5G Thử Nghiệm', 99000, '100 Mbps', '100GB', 'CA_NHAN');
SELECT id, name, price FROM service_packages WHERE name = '5G Thử Nghiệm';
UPDATE service_packages SET price = 109000 WHERE name = '5G Thử Nghiệm';
UPDATE service_packages SET status = 'inactive' WHERE name = '5G Thử Nghiệm';   -- xóa mềm
DELETE FROM service_packages WHERE name = '5G Thử Nghiệm';                       -- xóa hẳn (chỉ khi chưa có yêu cầu nào)

-- 2. JOIN: danh sách yêu cầu kèm khách hàng, gói cước, nhân viên phụ trách
SELECT CONCAT('YC', LPAD(r.id, 4, '0')) AS ma_yc, u.full_name AS khach_hang, u.phone,
       p.name AS goi_cuoc, r.loai_yeu_cau, r.status, s.full_name AS nhan_vien, r.created_at
FROM service_requests r
JOIN users u            ON u.id = r.customer_id
JOIN service_packages p ON p.id = r.package_id
LEFT JOIN users s       ON s.id = r.staff_id
ORDER BY r.created_at DESC;

-- 3. GROUP BY: số yêu cầu theo trạng thái trong một khoảng thời gian
SELECT status, COUNT(*) AS so_luong
FROM service_requests
WHERE created_at >= CURDATE() - INTERVAL 30 DAY
GROUP BY status
ORDER BY so_luong DESC;

-- 4. Số yêu cầu và doanh thu dự kiến theo gói (chỉ tính đăng ký/đổi gói đã hoàn tất)
SELECT p.name, COUNT(r.id) AS so_yeu_cau,
       SUM(r.status = 'HOAN_TAT') AS da_hoan_tat,
       SUM(CASE WHEN r.status = 'HOAN_TAT' THEN p.price ELSE 0 END) AS doanh_thu_thang
FROM service_packages p
LEFT JOIN service_requests r ON r.package_id = p.id AND r.loai_yeu_cau IN ('DANG_KY','DOI_GOI')
GROUP BY p.id, p.name
ORDER BY so_yeu_cau DESC;

-- 5. Hiệu suất nhân viên
SELECT s.username, s.full_name,
       SUM(r.status NOT IN ('HOAN_TAT','TU_CHOI','DA_HUY')) AS dang_xu_ly,
       SUM(r.status = 'HOAN_TAT') AS hoan_tat,
       SUM(r.status = 'TU_CHOI')  AS tu_choi
FROM users s
LEFT JOIN service_requests r ON r.staff_id = s.id
WHERE s.role = 'staff'
GROUP BY s.id, s.username, s.full_name;

-- 6. Số yêu cầu theo ngày (biểu đồ theo thời gian)
SELECT DATE(created_at) AS ngay, COUNT(*) AS so_yeu_cau
FROM service_requests
GROUP BY DATE(created_at)
ORDER BY ngay;

-- 7. Lịch sử xử lý một yêu cầu
SELECT l.created_at, l.hanh_dong, l.noi_dung, l.nguoi_thuc_hien
FROM request_logs l WHERE l.request_id = 1 ORDER BY l.id;

-- 8. Kiểm tra chỉ mục được dùng
EXPLAIN SELECT * FROM service_requests WHERE customer_id = 4 ORDER BY created_at DESC;
EXPLAIN SELECT * FROM service_requests WHERE staff_id = 2 AND status = 'DA_LIEN_HE';

-- 9. Kiểm tra toàn vẹn: các lệnh dưới đây PHẢI báo lỗi
-- DELETE FROM service_packages WHERE id = 1;            -- lỗi khóa ngoại: gói đang có yêu cầu
-- INSERT INTO service_requests (customer_id, package_id) VALUES (999, 1);   -- lỗi: khách không tồn tại
-- INSERT INTO users (phone, password, full_name) VALUES ('12345', 'x', 'A'); -- lỗi CHECK: SĐT sai định dạng
-- INSERT INTO users (phone, password, full_name) VALUES ('0912000001', 'x', 'A'); -- lỗi UNIQUE: trùng SĐT
