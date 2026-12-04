// Trợ lý AI tư vấn gói cước – gọi Gemini TỪ MÁY CHỦ.
// Khóa API chỉ nằm trong .env của backend, trình duyệt không bao giờ thấy.
// Dữ liệu gói cước lấy từ CSDL; AI được dặn không tự đặt giá hay chính sách.
const db = require('../db');
const { gemini } = require('../config');

const coAI = () => !!gemini.apiKey;

const taoPrompt = (goiCuoc, lichSu) => {
  const bangGoi = goiCuoc.map((g) =>
    `- ${g.name}: ${Number(g.price).toLocaleString('vi-VN')}đ/tháng, tốc độ ${g.speed}, data ${g.data_limit}, dành cho ${g.customer_type === 'TO_CHUC' ? 'tổ chức/doanh nghiệp' : 'cá nhân/hộ gia đình'}`
  ).join('\n');
  return [
    'Bạn là trợ lý tư vấn gói cước 5G của VNPT. Trả lời bằng tiếng Việt, ngắn gọn (tối đa 4 câu), lịch sự.',
    'CHỈ dùng danh sách gói cước dưới đây. Không được bịa giá, khuyến mãi, chính sách, thời gian lắp đặt hay vùng phủ sóng.',
    'Nếu câu hỏi nằm ngoài danh sách, liên quan đến hợp đồng, thanh toán, khiếu nại, sự cố kỹ thuật, hoặc bạn không chắc chắn,',
    'hãy trả lời đúng một câu: "Câu hỏi này cần nhân viên VNPT hỗ trợ, bạn vui lòng chờ trong giây lát."',
    'Không yêu cầu khách cung cấp mật khẩu, CCCD hay thông tin thẻ ngân hàng.',
    '',
    'DANH SÁCH GÓI CƯỚC ĐANG KINH DOANH:',
    bangGoi || '(chưa có gói nào)',
    '',
    'HỘI THOẠI GẦN ĐÂY:',
    ...lichSu.map((t) => `${t.loai === 'khach' ? 'Khách' : 'VNPT'}: ${t.message}`),
    'VNPT:',
  ].join('\n');
};

// Gọi Gemini REST API. Lỗi/hết thời gian thì trả null – khách vẫn chờ nhân viên như bình thường.
const goiGemini = async (prompt) => {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(gemini.model)}:generateContent`;
  const ctrl = new AbortController();
  const hen = setTimeout(() => ctrl.abort(), 15000);
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': gemini.apiKey },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.2, maxOutputTokens: 400 },
      }),
      signal: ctrl.signal,
    });
    if (!res.ok) { console.error('Gemini lỗi HTTP', res.status); return null; }
    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text).join('').trim();
    return text ? text.slice(0, 2000) : null;
  } catch (e) {
    console.error('Gemini lỗi:', e.message);
    return null;
  } finally {
    clearTimeout(hen);
  }
};

// Chạy nền sau khi khách gửi tin: trả lời khi AI đang bật cho cuộc chat này.
// Nút "AI bật/tắt" của nhân viên phụ trách quyết định – nhân viên muốn tự trả lời thì tắt AI.
const traLoiTuDong = async (chatKey) => {
  if (!coAI()) return;
  try {
    const [[phien]] = await db.query('SELECT ai_off FROM chat_sessions WHERE chat_key = ?', [chatKey]);
    if (!phien || phien.ai_off) return;
    const [goi] = await db.query("SELECT name, price, speed, data_limit, customer_type FROM service_packages WHERE status = 'active' ORDER BY price");
    const [lichSu] = await db.query(
      'SELECT loai, message FROM (SELECT id, loai, message FROM chat_messages WHERE chat_key = ? ORDER BY id DESC LIMIT 10) t ORDER BY id', [chatKey]);
    const traLoi = await goiGemini(taoPrompt(goi, lichSu));
    if (!traLoi) return;
    await db.query(
      "INSERT INTO chat_messages (chat_key, customer_id, loai, message, ho_ten, trang_thai, is_read) SELECT chat_key, customer_id, 'bot', ?, 'Trợ lý AI VNPT', 'DA_PHAN_HOI', 1 FROM chat_sessions WHERE chat_key = ?",
      [traLoi, chatKey]);
  } catch (e) {
    console.error('Trợ lý AI:', e.message);
  }
};

module.exports = { coAI, traLoiTuDong, taoPrompt };
