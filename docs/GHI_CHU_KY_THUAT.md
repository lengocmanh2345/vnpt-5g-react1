# Ghi chú kỹ thuật (dùng khi viết Chương 3–4 của báo cáo)

## 1. Danh sách REST API

Tất cả có tiền tố `/api`. Cột "Quyền" là kiểm tra **phía máy chủ** (`middleware/auth.js`), không phụ thuộc giao diện.

| Phương thức | Đường dẫn | Quyền | Chức năng |
|---|---|---|---|
| POST | `/register` | Công khai | Đăng ký tài khoản khách (users + customers, trong 1 giao dịch) |
| POST | `/login` | Công khai | Đăng nhập, trả JWT; sai 5 lần/15 phút bị tạm chặn |
| GET | `/auth/me` | Đã đăng nhập | Thông tin tài khoản hiện tại |
| GET / PUT | `/me/profile` | Đã đăng nhập | Xem/sửa hồ sơ (họ tên, địa chỉ, CCCD khai lần đầu) |
| PUT | `/me/password` | Đã đăng nhập | Đổi mật khẩu (phải nhập đúng mật khẩu cũ) |
| GET | `/packages` | Công khai | Gói đang kinh doanh |
| GET | `/packages/all` | admin | Tất cả gói |
| POST / PUT / DELETE | `/packages[/:id]` | admin | Thêm / sửa / ngừng kinh doanh (xóa mềm) |
| GET / POST / PUT | `/users`, `/users/:username` | admin | Quản lý nhân viên, xem khách hàng |
| PATCH | `/users/:username/lock` | admin | Khóa/mở khóa (không tự khóa mình) |
| POST | `/requests` | customer | Tạo yêu cầu (đăng ký, đổi gói, ngừng, báo sự cố) |
| GET | `/requests` | admin (tất cả), staff (chỉ đơn được giao) | Danh sách yêu cầu |
| GET | `/requests/mine` | customer | Yêu cầu của chính mình |
| GET | `/requests/:id` | chủ đơn / nhân viên được giao / admin | Chi tiết một yêu cầu |
| PATCH | `/requests/:id/assign` | admin | Phân công nhân viên |
| PATCH | `/requests/:id/status` | nhân viên được giao / admin | Đổi trạng thái theo quy tắc |
| POST | `/requests/:id/appointment` | nhân viên được giao / admin | Hẹn lịch (khi đã duyệt) |
| POST | `/requests/:id/supplement` | chủ đơn | Gửi bổ sung hồ sơ |
| PATCH | `/requests/:id/cancel` | chủ đơn | Hủy khi còn chờ xử lý |
| GET / PATCH | `/notifications`, `/notifications/read` | Đã đăng nhập | Thông báo và đánh dấu đã đọc |
| GET | `/stats?tu=&den=` | admin | Thống kê bằng GROUP BY |
| GET / POST / PUT / DELETE | `/chat/...` | khách / khách vãng lai / nhân viên | Tư vấn trực tuyến |
| GET | `/health` | Công khai | Kiểm tra kết nối CSDL |

## 2. Quy tắc chuyển trạng thái yêu cầu

```
                 ┌──────────── CAN_BO_SUNG ◄──────────┐
                 │  (khách bổ sung → về trạng thái cũ) │
                 ▼                                     │
CHO_XU_LY ──► DA_LIEN_HE ──► DA_DUYET ──(hẹn lịch)──► HOAN_TAT
    │             │
    ├─────────────┴──► TU_CHOI (bắt buộc ghi lý do)
    └──► DA_HUY (chỉ khách, khi còn CHO_XU_LY)
```

- Cài đặt tại `CHUYEN_TIEP` trong `vnpt-5g-backend/routes/requests.js`.
- `HOAN_TAT`, `TU_CHOI`, `DA_HUY` là trạng thái kết thúc, không đổi được nữa.
- Đăng ký mới chỉ được hoàn tất khi đã có lịch lắp đặt.
- Mỗi thay đổi được ghi vào `request_logs` và tạo `notifications` cho khách **trong cùng một giao dịch**
  (`db.giaoDich`), có khóa dòng `SELECT … FOR UPDATE` để hai nhân viên không ghi đè nhau.

## 3. Thiết kế CSDL (đối chiếu ERD mục 3.5)

| ERD trong báo cáo | Bảng cài đặt | Ghi chú |
|---|---|---|
| NGUOI_DUNG | `users` + `customers` | Tách hồ sơ khách (địa chỉ, CCCD) khỏi thông tin đăng nhập – quan hệ 1–1 |
| GOI_CUOC_5G | `service_packages` | Xóa mềm bằng `status` để không mất lịch sử |
| YEU_CAU_DICH_VU | `service_requests` | `thue_bao_id` tự tham chiếu tới đơn đăng ký gốc |
| (mới) | `request_logs` | Lịch sử xử lý, người thực hiện, thời điểm |
| (mới) | `request_supplements`, `appointments` | Bổ sung hồ sơ, lịch hẹn |
| PHIEN_CHAT | `chat_sessions` | Nhân viên phụ trách, bật/tắt AI |
| TIN_NHAN | `chat_messages` | FK tới `chat_sessions` (xóa phiên → xóa tin) |
| (mới) | `notifications` | Thông báo cho khách |

Ràng buộc đáng nêu trong báo cáo (xem `database/schema.sql`):

- **Khóa chính / khóa ngoại** ở mọi bảng; hành vi khi xóa được chọn có chủ đích: `RESTRICT` (không xóa khách/gói đang có yêu cầu), `CASCADE` (xóa yêu cầu → xóa log), `SET NULL` (xóa nhân viên → đơn về trạng thái chưa phân công).
- **UNIQUE**: `users.phone`, `users.username`, `customers.cccd`, `service_packages.name`, `appointments.request_id`, `chat_messages.client_id`.
- **CHECK**: SĐT 10 số bắt đầu bằng 0, CCCD 12 số, giá > 0, đơn đăng ký mới không có `thue_bao_id` còn các loại khác bắt buộc có.
- **ENUM** cho vai trò, loại yêu cầu, trạng thái → CSDL tự từ chối giá trị lạ.
- **Chỉ mục**: `(customer_id, created_at)` cho trang khách, `(staff_id, status)` cho trang nhân viên, `status`, `created_at` cho thống kê. Kiểm chứng bằng `EXPLAIN` trong `database/queries.sql`.
- **Chuẩn hóa**: tên/giá gói không lặp trong `service_requests` (chỉ lưu `package_id`); địa chỉ/CCCD trên yêu cầu là **ảnh chụp tại thời điểm gửi** (cố ý, vì khách có thể chuyển nhà sau này).

Quản trị CSDL:

- `database/db-user.sql`: backend dùng tài khoản `vnpt_app` chỉ có SELECT/INSERT/UPDATE/DELETE; tài khoản `vnpt_backup` chỉ đọc để sao lưu. Không dùng `root` cho ứng dụng.
- `database/backup.sh|.bat`, `restore.sh|.bat`: sao lưu bằng `mysqldump --single-transaction` (không khóa bảng khi đang chạy).

## 4. An toàn thông tin – trước và sau

| Vấn đề (theo nhận xét) | Trước | Sau |
|---|---|---|
| Khóa Gemini lộ | `VITE_API_KEY` trong `.env` frontend (biến `VITE_*` bị nhúng vào JS) | Xóa khỏi frontend; gọi Gemini từ backend bằng `GEMINI_API_KEY` (`services/troLyAI.js`). **Phải thu hồi khóa cũ trên Google AI Studio.** |
| Đặt lại mật khẩu | `POST /api/reset-password` không cần đăng nhập → ai biết SĐT cũng đổi được mật khẩu người khác | Gỡ bỏ; thay bằng `PUT /me/password` yêu cầu mật khẩu cũ; admin đặt lại mật khẩu nhân viên |
| Phân quyền | Vai trò đọc từ token; tài khoản bị khóa vẫn dùng token cũ đến hết hạn | Mỗi request đọc lại vai trò và trạng thái khóa từ CSDL |
| Nhân viên xem dữ liệu | Thấy toàn bộ yêu cầu | Chỉ thấy/sửa yêu cầu được giao |
| Bí mật JWT | Mặc định `'bi_mat'` nếu thiếu | Bắt buộc ≥ 32 ký tự, thiếu thì máy chủ không chạy |
| Dò mật khẩu | Không giới hạn | 5 lần sai / 15 phút |
| Thông báo lỗi | Trả nguyên `error.message` của MySQL ra ngoài | Lỗi hệ thống chỉ ghi log; client nhận thông báo chung |
| CORS | Mở cho mọi nguồn | Chỉ địa chỉ trong `CORS_ORIGINS` |
| Kiểm tra đầu vào | Thiếu (giá âm, SĐT sai… vẫn lưu) | `utils/kiemTra.js` ở backend + CHECK trong CSDL + kiểm tra sơ bộ ở form |
| Giả mạo tin AI | Khách vãng lai gửi `loai: "bot"` được | Chỉ máy chủ tạo tin của AI |
| SQL injection | Đã dùng truy vấn tham số hóa `?` | Giữ nguyên, có ca kiểm thử TC03 |
| Mật khẩu | bcrypt | Giữ bcrypt (cost 10) |

## 5. Trợ lý AI

- Đầu vào: 10 tin gần nhất của cuộc chat + danh sách gói **đang kinh doanh lấy từ CSDL**.
- Prompt (hàm `taoPrompt`) cấm tự đặt giá/khuyến mãi/chính sách; câu hỏi ngoài phạm vi phải chuyển nhân viên.
- Chỉ trả lời khi phiên chat chưa có nhân viên nhận và AI đang bật; lỗi/hết 15 giây thì bỏ qua, khách chờ nhân viên.
- `temperature = 0.2` để câu trả lời ổn định. Nên tự đánh giá bằng 10–20 câu hỏi mẫu (đúng giá, hỏi ngoài phạm vi, hỏi khuyến mãi không có…) và ghi kết quả vào báo cáo.

## 6. Thanh toán

Chỉ **mô phỏng**: lưu phương thức khách chọn vào ghi chú yêu cầu, không có trạng thái "đã thanh toán". Giao diện ghi rõ "(mô phỏng)".
