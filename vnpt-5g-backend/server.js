const app = require('./app');
const { port } = require('./config');
const { coAI } = require('./services/troLyAI');

app.listen(port, () => {
  console.log(`Backend đang chạy tại http://localhost:${port}`);
  console.log(coAI() ? 'Trợ lý AI: BẬT (Gemini gọi từ máy chủ)' : 'Trợ lý AI: TẮT (chưa đặt GEMINI_API_KEY)');
});
