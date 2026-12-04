const mysql = require('mysql2');
const { db } = require('./config');

const pool = mysql.createPool({
  ...db,
  waitForConnections: true,
  connectionLimit: 10,
  charset: 'utf8mb4',
  timezone: 'local',
  dateStrings: false,
});

const promisePool = pool.promise();

// Chạy nhiều câu lệnh trong một giao dịch: lỗi ở bất kỳ bước nào thì hoàn tác tất cả
promisePool.giaoDich = async (fn) => {
  const conn = await promisePool.getConnection();
  try {
    await conn.beginTransaction();
    const ketQua = await fn(conn);
    await conn.commit();
    return ketQua;
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
  }
};

module.exports = promisePool;
