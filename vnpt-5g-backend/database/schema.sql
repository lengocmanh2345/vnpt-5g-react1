-- =====================================================================
--  CSDL hệ thống quản lý đăng ký dịch vụ 5G – VNPT
--  Chạy được trên MySQL 8.0.16+ và MariaDB 10.5+ (cần hỗ trợ CHECK)
--  Cách chạy:  mysql -u root -p < database/schema.sql
--  CẢNH BÁO: script XÓA và tạo lại toàn bộ CSDL vnpt_5g_db.
-- =====================================================================
SET NAMES utf8mb4;

DROP DATABASE IF EXISTS vnpt_5g_db;
CREATE DATABASE vnpt_5g_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE vnpt_5g_db;

-- ---------------------------------------------------------------------
-- 1. users: tài khoản đăng nhập của cả 3 vai trò
--    Khách hàng đăng nhập bằng số điện thoại; admin/nhân viên bằng username.
--    Vai trò cố định 3 giá trị nên dùng ENUM thay cho bảng roles riêng.
-- ---------------------------------------------------------------------
CREATE TABLE users (
  id          INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  username    VARCHAR(50)   NULL,
  phone       VARCHAR(10)   NULL,
  password    VARCHAR(100)  NOT NULL COMMENT 'Chuỗi băm bcrypt, không bao giờ lưu mật khẩu gốc',
  full_name   VARCHAR(100)  NOT NULL,
  role        ENUM('customer','staff','admin') NOT NULL DEFAULT 'customer',
  is_locked   TINYINT(1)    NOT NULL DEFAULT 0,
  created_at  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_username (username),
  UNIQUE KEY uq_users_phone (phone),
  KEY idx_users_role (role),
  CONSTRAINT ck_users_login   CHECK (username IS NOT NULL OR phone IS NOT NULL),
  CONSTRAINT ck_users_phone   CHECK (phone IS NULL OR phone REGEXP '^0[0-9]{9}$'),
  CONSTRAINT ck_users_customer_phone CHECK (role <> 'customer' OR phone IS NOT NULL),
  CONSTRAINT ck_users_locked  CHECK (is_locked IN (0,1))
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- 2. customers: hồ sơ khách hàng (quan hệ 1–1 với users)
--    Tách khỏi users để users chỉ giữ thông tin đăng nhập (chuẩn hóa).
-- ---------------------------------------------------------------------
CREATE TABLE customers (
  user_id     INT UNSIGNED  NOT NULL,
  address     VARCHAR(255)  NULL,
  cccd        CHAR(12)      NULL,
  updated_at  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id),
  UNIQUE KEY uq_customers_cccd (cccd),
  CONSTRAINT fk_customers_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT ck_customers_cccd CHECK (cccd IS NULL OR cccd REGEXP '^[0-9]{12}$')
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- 3. service_packages: danh mục gói cước 5G
--    Xóa gói = chuyển status sang 'inactive' (xóa mềm) để không làm mất
--    lịch sử các yêu cầu đã đăng ký gói đó.
-- ---------------------------------------------------------------------
CREATE TABLE service_packages (
  id            INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  name          VARCHAR(100)  NOT NULL,
  price         INT UNSIGNED  NOT NULL COMMENT 'VNĐ/tháng',
  speed         VARCHAR(30)   NOT NULL,
  data_limit    VARCHAR(30)   NOT NULL,
  customer_type ENUM('CA_NHAN','TO_CHUC') NOT NULL DEFAULT 'CA_NHAN',
  status        ENUM('active','inactive') NOT NULL DEFAULT 'active',
  created_at    DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_packages_name (name),
  KEY idx_packages_status (status),
  CONSTRAINT ck_packages_price CHECK (price > 0 AND price <= 100000000)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- 4. service_requests: yêu cầu đăng ký / đổi gói / ngừng / báo sự cố
--    thue_bao_id trỏ về yêu cầu ĐĂNG KÝ đã hoàn tất (thuê bao đang dùng).
-- ---------------------------------------------------------------------
CREATE TABLE service_requests (
  id             INT UNSIGNED NOT NULL AUTO_INCREMENT,
  customer_id    INT UNSIGNED NOT NULL,
  package_id     INT UNSIGNED NOT NULL,
  loai_yeu_cau   ENUM('DANG_KY','DOI_GOI','NGUNG_DV','BAO_SU_CO') NOT NULL DEFAULT 'DANG_KY',
  status         ENUM('CHO_XU_LY','DA_LIEN_HE','DA_DUYET','CAN_BO_SUNG','HOAN_TAT','TU_CHOI','DA_HUY') NOT NULL DEFAULT 'CHO_XU_LY',
  prev_status    ENUM('CHO_XU_LY','DA_LIEN_HE','DA_DUYET') NULL COMMENT 'Trạng thái trước khi yêu cầu bổ sung',
  thue_bao_id    INT UNSIGNED NULL,
  staff_id       INT UNSIGNED NULL,
  note           VARCHAR(500) NULL COMMENT 'Ghi chú của khách',
  noi_dung_khach TEXT         NULL,
  staff_note     VARCHAR(500) NULL,
  dia_chi        VARCHAR(255) NULL,
  cccd           CHAR(12)     NULL,
  created_at     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_req_customer (customer_id, created_at),
  KEY idx_req_staff_status (staff_id, status),
  KEY idx_req_status (status),
  KEY idx_req_created (created_at),
  CONSTRAINT fk_req_customer FOREIGN KEY (customer_id) REFERENCES users(id) ON DELETE RESTRICT,
  CONSTRAINT fk_req_package  FOREIGN KEY (package_id)  REFERENCES service_packages(id) ON DELETE RESTRICT,
  CONSTRAINT fk_req_staff    FOREIGN KEY (staff_id)    REFERENCES users(id) ON DELETE SET NULL,
  CONSTRAINT fk_req_thuebao  FOREIGN KEY (thue_bao_id) REFERENCES service_requests(id) ON DELETE RESTRICT,
  CONSTRAINT ck_req_thuebao  CHECK ((loai_yeu_cau = 'DANG_KY') = (thue_bao_id IS NULL)),
  CONSTRAINT ck_req_cccd     CHECK (cccd IS NULL OR cccd REGEXP '^[0-9]{12}$')
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- 5. request_logs: lịch sử xử lý (ai làm gì, lúc nào) – chỉ thêm, không sửa
-- ---------------------------------------------------------------------
CREATE TABLE request_logs (
  id              INT UNSIGNED NOT NULL AUTO_INCREMENT,
  request_id      INT UNSIGNED NOT NULL,
  user_id         INT UNSIGNED NULL COMMENT 'Người thực hiện',
  hanh_dong       ENUM('TAO_MOI','PHAN_CONG','DOI_TRANG_THAI','HEN_LICH','GUI_BO_SUNG','HUY') NOT NULL,
  noi_dung        TEXT         NULL,
  nguoi_thuc_hien VARCHAR(100) NULL COMMENT 'Tên hiển thị tại thời điểm ghi',
  created_at      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_logs_request (request_id, id),
  CONSTRAINT fk_logs_request FOREIGN KEY (request_id) REFERENCES service_requests(id) ON DELETE CASCADE,
  CONSTRAINT fk_logs_user    FOREIGN KEY (user_id)    REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- 6. request_supplements: nội dung nhân viên yêu cầu bổ sung và khách trả lời
-- ---------------------------------------------------------------------
CREATE TABLE request_supplements (
  request_id  INT UNSIGNED NOT NULL,
  ly_do       VARCHAR(500) NOT NULL,
  noi_dung    TEXT         NULL COMMENT 'NULL = khách chưa bổ sung',
  updated_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (request_id),
  CONSTRAINT fk_sup_request FOREIGN KEY (request_id) REFERENCES service_requests(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- 7. appointments: lịch hẹn lắp đặt / khắc phục (mỗi yêu cầu tối đa 1 lịch)
-- ---------------------------------------------------------------------
CREATE TABLE appointments (
  id               INT UNSIGNED NOT NULL AUTO_INCREMENT,
  request_id       INT UNSIGNED NOT NULL,
  appointment_date DATETIME     NOT NULL,
  note             VARCHAR(500) NULL,
  created_at       DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_appt_request (request_id),
  KEY idx_appt_date (appointment_date),
  CONSTRAINT fk_appt_request FOREIGN KEY (request_id) REFERENCES service_requests(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- 8. chat_sessions: mỗi cuộc tư vấn (khách thành viên: chat_key = SĐT;
--    khách vãng lai: chat_key = GUEST-xxxxxxxx)
-- ---------------------------------------------------------------------
CREATE TABLE chat_sessions (
  chat_key    VARCHAR(20)  NOT NULL,
  customer_id INT UNSIGNED NULL,
  staff_id    INT UNSIGNED NULL COMMENT 'Nhân viên đang phụ trách',
  ai_off      TINYINT(1)   NOT NULL DEFAULT 0,
  created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (chat_key),
  KEY idx_chat_sess_staff (staff_id),
  CONSTRAINT fk_chat_sess_customer FOREIGN KEY (customer_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_chat_sess_staff    FOREIGN KEY (staff_id)    REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- 9. chat_messages: nội dung tin nhắn
-- ---------------------------------------------------------------------
CREATE TABLE chat_messages (
  id            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  chat_key      VARCHAR(20)  NOT NULL,
  client_id     VARCHAR(40)  NULL COMMENT 'Mã do trình duyệt sinh, chống gửi trùng',
  customer_id   INT UNSIGNED NULL,
  sender_id     INT UNSIGNED NULL COMMENT 'Nhân viên gửi (nếu có)',
  loai          ENUM('khach','admin','bot') NOT NULL,
  message       TEXT         NOT NULL,
  ho_ten        VARCHAR(100) NULL,
  trang_thai    ENUM('MOI','DA_PHAN_HOI') NOT NULL DEFAULT 'MOI',
  is_read       TINYINT(1)   NOT NULL DEFAULT 0,
  khach_da_xem  TINYINT(1)   NOT NULL DEFAULT 0,
  created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_chat_client (client_id),
  KEY idx_chat_key (chat_key, id),
  KEY idx_chat_customer (customer_id),
  CONSTRAINT fk_chat_session  FOREIGN KEY (chat_key)    REFERENCES chat_sessions(chat_key) ON DELETE CASCADE,
  CONSTRAINT fk_chat_customer FOREIGN KEY (customer_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_chat_sender   FOREIGN KEY (sender_id)   REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- 10. notifications: thông báo cho khách khi yêu cầu thay đổi
-- ---------------------------------------------------------------------
CREATE TABLE notifications (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id     INT UNSIGNED NOT NULL,
  request_id  INT UNSIGNED NULL,
  loai        VARCHAR(30)  NOT NULL COMMENT 'Trạng thái mới hoặc HEN_LICH',
  tieu_de     VARCHAR(150) NOT NULL,
  noi_dung    VARCHAR(500) NULL,
  is_read     TINYINT(1)   NOT NULL DEFAULT 0,
  created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_noti_user (user_id, is_read, id),
  CONSTRAINT fk_noti_user    FOREIGN KEY (user_id)    REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_noti_request FOREIGN KEY (request_id) REFERENCES service_requests(id) ON DELETE CASCADE
) ENGINE=InnoDB;
