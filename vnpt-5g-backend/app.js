// Tạo ứng dụng Express (tách khỏi server.js để kiểm thử tự động gọi được mà không mở cổng)
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { corsOrigins } = require('./config');
const db = require('./db');

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(helmet());
app.use(cors({ origin: corsOrigins }));
app.use(express.json({ limit: '100kb' }));

app.get('/api/health', async (req, res) => {
  await db.query('SELECT 1');
  res.json({ ok: true, db: 'connected' });
});

app.use('/api', require('./routes/auth'));
app.use('/api', require('./routes/users'));
app.use('/api', require('./routes/packages'));
app.use('/api', require('./routes/requests'));
app.use('/api', require('./routes/chat'));
app.use('/api', require('./routes/notifications'));
app.use('/api', require('./routes/stats'));

app.use('/api', (req, res) => res.status(404).json({ message: 'Không tìm thấy API' }));

// Xử lý lỗi tập trung: lỗi nhập liệu trả đúng thông báo; lỗi hệ thống chỉ ghi log,
// không trả chi tiết SQL/stack ra ngoài.
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err.status && err.status < 500) return res.status(err.status).json({ message: err.message });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ message: 'Dữ liệu gửi lên không đúng định dạng JSON' });
  if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: 'Dữ liệu bị trùng với bản ghi đã có' });
  if (err.code === 'ER_ROW_IS_REFERENCED_2' || err.code === 'ER_NO_REFERENCED_ROW_2') {
    return res.status(409).json({ message: 'Dữ liệu đang được tham chiếu hoặc tham chiếu không tồn tại' });
  }
  if (err.code === 'ER_CONSTRAINT_FAILED' || err.code === 'ER_CHECK_CONSTRAINT_VIOLATED') {
    return res.status(400).json({ message: 'Dữ liệu vi phạm ràng buộc của hệ thống' });
  }
  console.error(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`, err);
  res.status(500).json({ message: 'Lỗi máy chủ, vui lòng thử lại sau' });
});

module.exports = app;
