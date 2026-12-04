const app = require('./app');
const { port } = require('./config');
const { coAI } = require('./services/troLyAI');

const batDau = async () => {
  // Trên máy chủ đám mây: đặt DB_AUTO_INIT=true để tự tạo bảng + dữ liệu mẫu lần đầu
  if (process.env.DB_AUTO_INIT === 'true') {
    const moi = await require('./database/khoiTao')();
    console.log(moi ? 'CSDL trống: đã tạo bảng và nạp dữ liệu mẫu.' : 'CSDL đã có dữ liệu.');
  }
  app.listen(port, () => {
    console.log(`Backend đang chạy tại http://localhost:${port}`);
    console.log(coAI() ? 'Trợ lý AI: BẬT (Gemini gọi từ máy chủ)' : 'Trợ lý AI: TẮT (chưa đặt GEMINI_API_KEY)');
  });
};

batDau().catch((e) => {
  console.error('Không khởi động được backend:', e.message);
  process.exit(1);
});
