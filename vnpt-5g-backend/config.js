// Đọc cấu hình từ biến môi trường (.env). Thiếu biến bắt buộc thì dừng ngay,
// không dùng giá trị mặc định cho bí mật.
require('dotenv').config({ path: require('path').join(__dirname, '.env') });

const batBuoc = ['DB_HOST', 'DB_USER', 'DB_NAME', 'JWT_SECRET'];
const thieu = batBuoc.filter((k) => !process.env[k]);
if (thieu.length) {
  console.error(`Thiếu biến môi trường: ${thieu.join(', ')}. Hãy tạo file .env theo mẫu .env.example`);
  process.exit(1);
}
if (process.env.JWT_SECRET.length < 32) {
  console.error('JWT_SECRET phải dài ít nhất 32 ký tự (dùng chuỗi ngẫu nhiên).');
  process.exit(1);
}

// MySQL 8+ xác thực bằng caching_sha2_password: khi chưa có TLS, client phải xin khóa RSA của máy chủ.
// Chỉ cho phép việc này khi CSDL ở ngay máy này (localhost) – không có đường mạng nào để bị nghe lén.
// CSDL ở máy khác thì phải dùng TLS, hoặc tự bật DB_ALLOW_PUBLIC_KEY_RETRIEVAL=true nếu chấp nhận rủi ro.
const laMayNay = ['localhost', '127.0.0.1', '::1'].includes(process.env.DB_HOST);

module.exports = {
  port: Number(process.env.PORT) || 5000,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpires: process.env.JWT_EXPIRES || '8h',
  // Danh sách địa chỉ frontend được phép gọi API, phân tách bằng dấu phẩy
  corsOrigins: (process.env.CORS_ORIGINS || 'http://localhost:5173').split(',').map((s) => s.trim()),
  db: {
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME,
    allowPublicKeyRetrieval: laMayNay || process.env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL === 'true',
  },
  gemini: {
    apiKey: process.env.GEMINI_API_KEY || '',
    model: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
  },
};
