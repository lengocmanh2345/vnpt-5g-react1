// Tự tạo bảng và nạp dữ liệu mẫu khi CSDL còn trống.
// Dùng khi triển khai lên máy chủ đám mây (Railway...) – nơi không tiện chạy file .sql bằng tay.
// Chạy schema.sql + seed.sql trên CSDL đang cấu hình (DB_NAME), bỏ qua các lệnh
// DROP/CREATE DATABASE và USE vì trên đám mây CSDL đã được nhà cung cấp tạo sẵn.
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const { db } = require('../config');

const boLenhCSDL = (sql) =>
  sql.split(/\r?\n/).filter((dong) => !/^\s*(DROP DATABASE|CREATE DATABASE|USE)\b/i.test(dong)).join('\n');

// Trả về true nếu vừa tạo mới, false nếu CSDL đã có dữ liệu (không làm gì)
const khoiTaoNeuTrong = async () => {
  const conn = await mysql.createConnection({ ...db, multipleStatements: true, charset: 'utf8mb4' });
  try {
    const [[{ soBang }]] = await conn.query(
      "SELECT COUNT(*) AS soBang FROM information_schema.tables WHERE table_schema = DATABASE() AND table_name = 'users'");
    if (soBang > 0) return false;
    for (const tep of ['schema.sql', 'seed.sql']) {
      await conn.query(boLenhCSDL(fs.readFileSync(path.join(__dirname, tep), 'utf8')));
    }
    return true;
  } finally {
    await conn.end();
  }
};

module.exports = khoiTaoNeuTrong;

// Chạy trực tiếp: node database/khoiTao.js
if (require.main === module) {
  khoiTaoNeuTrong()
    .then((moi) => { console.log(moi ? 'Đã tạo bảng và nạp dữ liệu mẫu.' : 'CSDL đã có dữ liệu, không thay đổi gì.'); process.exit(0); })
    .catch((e) => { console.error('Lỗi khởi tạo CSDL:', e.message); process.exit(1); });
}
