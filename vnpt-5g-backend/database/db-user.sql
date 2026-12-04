-- =====================================================================
--  Tài khoản CSDL riêng cho ứng dụng – nguyên tắc quyền tối thiểu.
--  Backend KHÔNG dùng tài khoản root: tài khoản vnpt_app chỉ được
--  đọc/ghi dữ liệu, không được tạo/xóa bảng hay cấp quyền.
--  Chạy bằng root:  mysql -u root -p < database/db-user.sql
--  NHỚ đổi mật khẩu bên dưới và ghi cùng mật khẩu vào file .env (DB_PASSWORD)
-- =====================================================================
SET NAMES utf8mb4;
CREATE USER IF NOT EXISTS 'vnpt_app'@'localhost' IDENTIFIED BY 'DoiMatKhauNay@2026';
GRANT SELECT, INSERT, UPDATE, DELETE ON vnpt_5g_db.* TO 'vnpt_app'@'localhost';

-- Tài khoản chỉ dùng để sao lưu (mysqldump)
CREATE USER IF NOT EXISTS 'vnpt_backup'@'localhost' IDENTIFIED BY 'DoiMatKhauSaoLuu@2026';
GRANT SELECT, LOCK TABLES, SHOW VIEW, TRIGGER, EVENT ON vnpt_5g_db.* TO 'vnpt_backup'@'localhost';

FLUSH PRIVILEGES;
SHOW GRANTS FOR 'vnpt_app'@'localhost';
