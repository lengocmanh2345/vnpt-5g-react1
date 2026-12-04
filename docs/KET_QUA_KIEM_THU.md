# Kết quả kiểm thử

- Ngày chạy: 04/12/2026
- Môi trường: Windows, Node.js 26.13, MySQL Community Server 26.10; CSDL nạp từ `schema.sql` + `seed.sql`
  (cũng đã chạy đạt trên Linux, Node.js 22, MariaDB 10.11)
- Cách chạy lại: `cd vnpt-5g-backend && npm test` và `bash tests/tc12-backup.sh`
- Mã kiểm thử: `vnpt-5g-backend/tests/api.test.js` (mỗi ca có tên bắt đầu bằng mã TC tương ứng)

> Khi chạy lại trên máy của bạn, hãy chụp màn hình kết quả `npm test` để làm minh chứng trong báo cáo.

| Mã | Kịch bản | Điều kiện / dữ liệu vào | Kết quả mong đợi | Kết quả thực tế | Trạng thái |
|---|---|---|---|---|---|
| TC01 | Đăng ký hợp lệ | SĐT mới 10 số, mật khẩu ≥ 6 ký tự, họ tên, địa chỉ | Lưu tài khoản trong CSDL | HTTP 201; có 1 dòng `users` (role `customer`) + 1 dòng `customers`; mật khẩu lưu dạng bcrypt `$2b$10$…`, khác mật khẩu gốc | Đạt |
| TC01b | Đăng ký sai dữ liệu | SĐT `12345`; mật khẩu `123` | Từ chối | HTTP 400 kèm thông báo lỗi cho cả hai trường hợp | Đạt |
| TC02 | Trùng số điện thoại | Đăng ký lại SĐT của TC01 | Từ chối và báo lỗi | HTTP 409 "Số điện thoại này đã được đăng ký!"; CSDL vẫn chỉ có 1 tài khoản | Đạt |
| TC03 | Sai mật khẩu | Đúng SĐT, sai mật khẩu; thử chuỗi `' OR '1'='1` | Không cho đăng nhập | HTTP 401, không trả token; chuỗi SQL injection cũng bị 401 | Đạt |
| TC04 | Khách gọi API quản trị | Token khách gọi `GET /users`, `POST /packages`, `GET /stats`; không token; token giả | Từ chối truy cập | 403 với token khách; 401 khi không có hoặc token giả; API đặt lại mật khẩu không xác thực đã bị gỡ (404) | Đạt |
| TC05 | Thêm/sửa gói cước | Admin thêm gói, sửa giá 123.000 → 133.000 | Dữ liệu đồng bộ | API công khai `/packages` trả đúng giá và tốc độ mới; giá âm → 400; trùng tên → 409 | Đạt |
| TC06 | Gửi yêu cầu dịch vụ | Khách gửi đăng ký gói | Sinh mã, lưu yêu cầu | HTTP 201, mã `YCxxxx`; dòng `service_requests` trạng thái `CHO_XU_LY`, địa chỉ lấy từ hồ sơ; nhật ký `TAO_MOI`; gửi trùng khi đơn cũ chưa xong → 409 | Đạt |
| TC07 | Nhân viên xử lý | Admin phân công nv01; nv01 chuyển trạng thái | Cập nhật trạng thái và lịch sử | Chưa phân công → 403; nv02 → 403; `CHO_XU_LY→HOAN_TAT` → 400; từ chối thiếu lý do → 400; hoàn tất khi chưa hẹn lịch → 400; luồng đúng thành công; nhật ký đủ 6 bước; khách nhận thông báo | Đạt |
| TC08 | Truy cập từ thiết bị khác | Đăng nhập lại (phiên mới) | Nhận đúng dữ liệu đã lưu | Thấy trạng thái `HOAN_TAT`, nhân viên phụ trách, lịch hẹn, 6 bước lịch sử. Kiểm thử thêm bằng trình duyệt: 3 phiên độc lập (khách, nhân viên, khách ở phiên khác) | Đạt |
| TC09 | Xem yêu cầu người khác | Khách B xem/hủy yêu cầu của A; nv02 xem đơn của nv01 | Từ chối truy cập trái phép | Khách B → 403 (xem), 404 (hủy); nv02 → 403; danh sách của B không chứa đơn của A; B đổi gói trên thuê bao của A → 400 | Đạt |
| TC10 | Thống kê theo thời gian | `GET /stats?tu=…&den=…` (30 ngày) | Khớp truy vấn CSDL | Số theo trạng thái trùng khớp với `SELECT status, COUNT(*) … GROUP BY status` chạy trực tiếp; ngày sai định dạng → 400 | Đạt |
| TC11 | Khởi động lại máy chủ | Chạy tiến trình máy chủ mới, đọc lại yêu cầu ở TC06 | Dữ liệu không bị mất | Máy chủ mới trả đúng yêu cầu, trạng thái `HOAN_TAT` | Đạt |
| TC12 | Sao lưu và phục hồi | `mysqldump` → xóa toàn bộ `request_logs`, `chat_messages`, `notifications` → phục hồi | Khôi phục được dữ liệu | Trước: 7 users / 8 yêu cầu / 21 log / 2 tin nhắn → sau khi xóa: 0 log / 0 tin nhắn → sau phục hồi: 7 / 8 / 21 / 2, trùng khớp. Lần chạy đầu thất bại (ERROR 3546) do MySQL bật GTID; khắc phục bằng `mysqldump --set-gtid-purged=OFF` | Đạt |
| Bổ sung | Giả mạo tin trợ lý AI | Khách vãng lai gửi `loai: "bot"` | Không được tạo tin của AI | Tin lưu với loại `khach` | Đạt |
| Bổ sung | Đọc chat người khác | Khách B gọi `/chat/mine` | Chỉ thấy chat của mình | Không có tin nào của A | Đạt |

## Kiểm thử giao diện (thủ công/tự động bằng trình duyệt)

| Luồng | Kết quả |
|---|---|
| Khách đăng nhập → Đăng ký gói 5G Gia Đình (địa chỉ tự điền từ hồ sơ) → chuyển sang Lịch sử | Tạo YC0009, lưu địa chỉ và phương thức thanh toán (mô phỏng) |
| Nhân viên nv01 mở Xử lý yêu cầu → chọn YC0009 → nhập phản hồi → bấm "Đã liên hệ" | CSDL chuyển `DA_LIEN_HE` |
| Khách đăng nhập ở phiên trình duyệt khác → Lịch sử | Thấy "Đã liên hệ", phản hồi của nhân viên, chuông báo có thông báo mới |
| Nhân viên yêu cầu bổ sung → khách điền form bổ sung | Yêu cầu quay về trạng thái trước, nhân viên thấy nội dung khách trả lời |
| Khách sửa địa chỉ ở Thông tin cá nhân | Lưu vào bảng `customers` |
| Dashboard admin | Biểu đồ trạng thái, theo gói, theo ngày, theo nhân viên lấy từ `/api/stats` |
| Phân trang Quản lý yêu cầu (15 yêu cầu, 10 dòng/trang) | Trang 1: "Hiển thị 1–10 / 15" (10 dòng); trang 2: "11–15 / 15" (5 dòng); lọc/tìm kiếm xong vẫn phân trang đúng |
