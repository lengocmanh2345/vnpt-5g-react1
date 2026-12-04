# Hệ thống đăng ký và quản lý dịch vụ 5G – VNPT

Báo cáo thực tập tốt nghiệp – Lê Ngọc Mạnh.

Website cho phép khách hàng xem gói cước 5G, gửi yêu cầu (đăng ký mới, đổi gói, ngừng dịch vụ, báo sự cố),
được tư vấn trực tuyến; quản trị viên tiếp nhận và phân công; nhân viên xử lý và cập nhật trạng thái.

## Kiến trúc

```
Trình duyệt (ReactJS + Vite + Tailwind)  ──HTTP/JSON──►  Backend (Node.js + Express)  ──SQL──►  MySQL
  giao diện, biểu mẫu, hiển thị                          xác thực JWT, phân quyền,               lưu trữ tập trung,
  (chỉ giữ token đăng nhập)                              kiểm tra dữ liệu, nghiệp vụ, REST API   ràng buộc toàn vẹn
                                                         gọi Gemini (trợ lý AI) từ máy chủ
```

| Thư mục | Nội dung |
|---|---|
| `src/` | Frontend React: `pages/` (public, admin, staff), `components/`, `utils/` (gọi API) |
| `src/utils/api.js` | Điểm gọi API duy nhất, đọc địa chỉ backend từ `VITE_API_URL` |
| `vnpt-5g-backend/app.js` | Khởi tạo Express, middleware bảo mật, xử lý lỗi tập trung |
| `vnpt-5g-backend/routes/` | REST API theo chức năng: `auth`, `users`, `packages`, `requests`, `chat`, `notifications`, `stats` |
| `vnpt-5g-backend/middleware/auth.js` | Xác thực JWT, đọc lại vai trò từ CSDL, phân quyền |
| `vnpt-5g-backend/database/` | Script tạo CSDL, dữ liệu thử nghiệm, truy vấn mẫu, tài khoản CSDL, sao lưu/phục hồi |
| `vnpt-5g-backend/tests/` | Kiểm thử tự động TC01–TC12 |
| `docs/` | Danh sách API, kết quả kiểm thử, ghi chú kỹ thuật |

## Cài đặt và chạy

Yêu cầu: Node.js 18+, MySQL 8.0.16+ (hoặc MariaDB 10.5+, XAMPP bản mới cũng được).

### 1. Tạo cơ sở dữ liệu

```bash
cd vnpt-5g-backend
mysql -u root -p < database/schema.sql          # tạo CSDL vnpt_5g_db (XÓA bản cũ nếu có)
mysql -u root -p vnpt_5g_db < database/seed.sql # dữ liệu thử nghiệm
mysql -u root -p < database/db-user.sql         # tài khoản vnpt_app cho backend (nhớ đổi mật khẩu trong file)
```

Trên Windows dùng XAMPP: chạy các lệnh trên trong `C:\xampp\mysql\bin`, hoặc mở phpMyAdmin → Import lần lượt từng file.

### 2. Chạy backend

```bash
cd vnpt-5g-backend
cp .env.example .env      # Windows: copy .env.example .env
# Mở .env, điền DB_PASSWORD và JWT_SECRET (chuỗi ngẫu nhiên ≥ 32 ký tự):
#   node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
npm install
npm start                 # http://localhost:5000  –  kiểm tra: http://localhost:5000/api/health
```

### 3. Chạy frontend

```bash
# ở thư mục gốc dự án
cp .env.example .env
npm install
npm run dev               # http://localhost:5173
```

### Tài khoản demo (từ `seed.sql`)

| Vai trò | Đăng nhập | Mật khẩu |
|---|---|---|
| Quản trị viên | `admin` | `Admin@123` |
| Nhân viên | `nv01`, `nv02` | `Nhanvien@123` |
| Khách hàng | `0912000001` … `0912000004` | `Khach@123` |

Dữ liệu khách hàng trong `seed.sql` là **dữ liệu giả lập**.

## Kiểm thử

```bash
cd vnpt-5g-backend
npm test                          # TC01–TC11 + kiểm thử bảo mật chat (cần CSDL đã nạp seed.sql)
bash tests/tc12-backup.sh         # TC12 sao lưu – phục hồi (cần quyền root MySQL)
```

Kết quả chi tiết: [`docs/KET_QUA_KIEM_THU.md`](docs/KET_QUA_KIEM_THU.md).

## Sao lưu và phục hồi

```bash
bash database/backup.sh                          # tạo database/backups/vnpt_5g_db_<ngày giờ>.sql
bash database/restore.sh database/backups/<file>.sql
```

Windows: `database\backup.bat` và `database\restore.bat <file>` (sửa `MYSQL_BIN` nếu không dùng XAMPP).

## Đưa lên Internet (Vercel + ngrok)

Frontend đặt trên Vercel; backend và MySQL vẫn chạy trên máy cá nhân, được mở ra Internet qua ngrok.
Link Vercel chỉ dùng được khi máy đang bật, đang chạy backend và ngrok.

```
Trình duyệt ──► Vercel (frontend tĩnh) ──gọi API──► https://<dev-domain>.ngrok-free.dev ──► máy cá nhân: Express :5000 ──► MySQL
```

1. Tạo tài khoản ngrok, lấy **dev domain** (Gateway → Domains) và **authtoken**.
2. Cài và đăng nhập ngrok: `winget install ngrok.ngrok` rồi `ngrok config add-authtoken <token>`.
3. Trong `vnpt-5g-backend/.env`, thêm địa chỉ Vercel vào `CORS_ORIGINS`:
   `CORS_ORIGINS=http://localhost:5173,https://<ten-du-an>.vercel.app`
4. Chạy backend (`npm start`), rồi ở terminal khác: `ngrok http 5000`.
5. Trên Vercel → Settings → Environment Variables: `VITE_API_URL = https://<dev-domain>.ngrok-free.dev/api` → Redeploy.

Ghi chú kỹ thuật:
- Gói ngrok miễn phí chèn trang cảnh báo trước mỗi request; `src/utils/api.js` (`ganHeaderNgrok`) tự gắn header `ngrok-skip-browser-warning` cho các lời gọi API.
- `vercel.json` chuyển mọi đường dẫn về `index.html` để React Router xử lý (tải lại `/admin/dashboard` không bị 404).
- Chỉ cổng 5000 (API) được mở ra ngoài; MySQL (3306) không bao giờ lộ ra Internet.

## Triển khai luôn chạy (Railway + Vercel)

Không phụ thuộc máy cá nhân: MySQL và backend chạy trên Railway, frontend trên Vercel.

```
Trình duyệt ──► Vercel (frontend) ──► Railway: backend Express ──mạng nội bộ──► Railway: MySQL
```

1. Railway → New Project → **Database → MySQL**.
2. Trong cùng project → **New → GitHub Repo** → chọn repo này. Ở service vừa tạo:
   - Settings → **Root Directory** = `vnpt-5g-backend`
   - Variables (tham chiếu biến của service MySQL):
     ```
     DB_HOST=${{MySQL.MYSQLHOST}}
     DB_PORT=${{MySQL.MYSQLPORT}}
     DB_USER=${{MySQL.MYSQLUSER}}
     DB_PASSWORD=${{MySQL.MYSQLPASSWORD}}
     DB_NAME=${{MySQL.MYSQLDATABASE}}
     DB_ALLOW_PUBLIC_KEY_RETRIEVAL=true
     DB_AUTO_INIT=true
     JWT_SECRET=<chuỗi ngẫu nhiên ≥ 32 ký tự>
     CORS_ORIGINS=https://<ten-du-an>.vercel.app
     ```
   - Settings → Networking → **Generate Domain** → được `https://<ten>.up.railway.app`.
3. Lần chạy đầu, `DB_AUTO_INIT=true` làm backend tự chạy `schema.sql` + `seed.sql` (`database/khoiTao.js`) nếu CSDL trống.
4. Vercel → `VITE_API_URL = https://<ten>.up.railway.app/api` → Redeploy.

Ghi chú kỹ thuật:
- `DB_ALLOW_PUBLIC_KEY_RETRIEVAL=true`: MySQL 8+ xác thực bằng `caching_sha2_password`; khi kết nối không TLS, client phải xin khóa RSA của máy chủ. Chấp nhận được vì backend và MySQL nói chuyện qua mạng nội bộ của Railway, không đi ra Internet.
- Gói Free của Railway cho dịch vụ "ngủ" khi không có truy cập; request đầu tiên sau đó chậm vài giây.

## Trợ lý AI (không bắt buộc)

Đặt `GEMINI_API_KEY` trong `vnpt-5g-backend/.env`. Khóa chỉ nằm ở máy chủ; trình duyệt không bao giờ nhận được.
Không đặt khóa thì hệ thống vẫn chạy, khách chờ nhân viên trả lời.

## Ghi chú về mã nguồn kế thừa

- Khung dự án tạo từ template chính thức `create-vite` (React), giấy phép MIT.
- Thư viện: React, React Router, Tailwind CSS, Chart.js / react-chartjs-2, Express, mysql2, bcryptjs, jsonwebtoken, helmet, cors (đều mã nguồn mở, xem `package.json`).
- Có sử dụng công cụ AI hỗ trợ lập trình; phần nào do AI hỗ trợ được nêu trong báo cáo.
