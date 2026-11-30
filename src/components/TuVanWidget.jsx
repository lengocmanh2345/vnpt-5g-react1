import { useState, useEffect, useRef } from 'react';
import {
  layNguoiDung, docHoiThoai, themTinNhan, danhDauDaPhanHoi,
  aiDangBat, theoDoiThayDoi,
} from '../utils/chatStorage';

const API_KEY = import.meta.env.VITE_API_KEY;
const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent?key=${API_KEY}`;

const quickReplies = [
  'Gói 5G nào rẻ nhất?',
  'Khuyến mãi tháng này?',
  'Thủ tục lắp Wifi?',
  'Địa chỉ VNPT Kiến An?',
];

export default function TuVanWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [noiDung, setNoiDung] = useState('');
  const [nguoiDung, setNguoiDung] = useState(layNguoiDung);
  const [danhSachTinNhan, setDanhSachTinNhan] = useState([]);
  const [dangGoiAI, setDangGoiAI] = useState({}); // theo từng cuộc chat
  const dangGoiRef = useRef(new Set());
  const chatEndRef = useRef(null);

  const { maChat } = nguoiDung;
  const isTyping = !!dangGoiAI[maChat];
  const tinCuoiId = danhSachTinNhan.at(-1)?.id;

  // Cập nhật trực tiếp: tin nhắn mới và trạng thái đăng nhập
  useEffect(() => {
    const dongBo = () => {
      const nd = layNguoiDung();
      setNguoiDung((cu) => (JSON.stringify(cu) === JSON.stringify(nd) ? cu : nd));
      const ds = docHoiThoai(nd.maChat);
      setDanhSachTinNhan((cu) => (JSON.stringify(cu) === JSON.stringify(ds) ? cu : ds));
    };
    dongBo();
    return theoDoiThayDoi(dongBo);
  }, []);

  // Chỉ cuộn khi mở khung chat, có tin mới hoặc AI đang trả lời
  useEffect(() => {
    if (isOpen) chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [isOpen, tinCuoiId, isTyping]);

  const datDangGoi = (ma, giaTri) => {
    if (giaTri) dangGoiRef.current.add(ma);
    else dangGoiRef.current.delete(ma);
    setDangGoiAI((cu) => ({ ...cu, [ma]: giaTri }));
  };

  const askAI = async (tinKhach) => {
    const ma = tinKhach.sdt;
    datDangGoi(ma, true);
    let traLoi;
    try {
      const huongDan = `Bạn là trợ lý chăm sóc khách hàng của VNPT Kiến An - Hải Phòng.
Trả lời bằng tiếng Việt, thân thiện, lễ phép và chuyên nghiệp.
Thông tin bạn có:
- Các gói cước 5G có giá từ 180.000đ đến 500.000đ.
- Khuyến mãi hiện tại: Tặng 700.000đ khi lắp Combo Internet + Wifi Mesh.
- Địa chỉ: Kiến An, Hải Phòng.
Nếu không có thông tin, hãy nói chưa rõ và đề nghị khách chờ nhân viên. Không tự đoán.`;

      // Gửi kèm các tin gần nhất để AI nhớ ngữ cảnh
      const lichSu = docHoiThoai(ma)
        .slice(-10)
        .map((t) => ({
          role: t.loai === 'khach' ? 'user' : 'model',
          parts: [{ text: t.noiDung }],
        }));

      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: huongDan }] },
          contents: lichSu,
          generationConfig: { maxOutputTokens: 2048, temperature: 0.7 },
        }),
      });

      const data = await response.json();
      if (!response.ok || data.error) throw new Error(data.error?.message || 'Lỗi API');

      traLoi = (data.candidates?.[0]?.content?.parts || [])
        .map((p) => p.text || '')
        .join('');
      if (!traLoi.trim()) throw new Error('AI trả về nội dung rỗng');
    } catch (error) {
      console.error('Lỗi AI chi tiết:', error);
      traLoi = 'Dạ, hiện tại hệ thống AI đang bận. Bạn vui lòng chờ nhân viên hoặc gọi Hotline 1800 1267 để được hỗ trợ nhé!';
    }

    // Bỏ câu trả lời nếu Admin đã tiếp quản hoặc cuộc chat đã bị xóa
    const conCauHoi = docHoiThoai(ma).some((t) => t.id === tinKhach.id);
    if (aiDangBat(ma) && conCauHoi) {
      themTinNhan({
        sdt: ma,
        loaiKhach: tinKhach.loaiKhach,
        hoTen: 'Trợ lý AI VNPT',
        loai: 'bot',
        noiDung: traLoi,
      });
      // AI trả lời không đổi trạng thái: tin vẫn chờ Admin xem
    }
    datDangGoi(ma, false);
  };

  const handleGuiTinNhan = async (text) => {
    const nd = layNguoiDung();
    if (!text.trim() || dangGoiRef.current.has(nd.maChat)) return;
    setNoiDung('');

    const tinKhach = themTinNhan({
      sdt: nd.maChat,
      loaiKhach: nd.loaiKhach,
      hoTen: nd.hoTen,
      loai: 'khach',
      noiDung: text.trim(),
      trangThai: 'MOI',
      daDoc: false,
      phanHoi: '',
    });

    if (aiDangBat(nd.maChat)) await askAI(tinKhach);
  };

  if (nguoiDung.loaiKhach === 'THANH_VIEN') return null;
  
  return (
    <div className="fixed bottom-6 right-6 z-50">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="bg-vnpt-orange text-white w-16 h-16 rounded-full shadow-[0_0_20px_rgba(243,112,33,0.5)] flex items-center justify-center text-3xl hover:scale-110 transition-transform animate-bounce"
      >
        💬
      </button>

      {isOpen && (
        <div className="absolute bottom-20 right-0 w-[350px] bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden flex flex-col h-[500px]">
          <div className="bg-gradient-to-r from-vnpt-blue to-vnpt-cyan p-4 text-white flex justify-between items-center shrink-0">
            <div>
              <h3 className="font-bold text-lg">Tư vấn VNPT</h3>
              <p className="text-xs text-blue-100">
                {nguoiDung.hoTen}
                {nguoiDung.loaiKhach === 'THANH_VIEN' && ` • ${maChat}`}
              </p>
              <p className="text-xs text-blue-100">
                {aiDangBat(maChat) ? 'Trợ lý AI (Google Gemini) đang hỗ trợ' : 'Đã chuyển sang nhân viên hỗ trợ'}
              </p>
            </div>
            <button onClick={() => setIsOpen(false)} className="text-white hover:text-red-200 text-2xl font-bold leading-none">&times;</button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 bg-gray-50 flex flex-col gap-4">
            {danhSachTinNhan.length === 0 && (
              <div className="self-start max-w-[85%] p-3 rounded-2xl rounded-tl-none text-sm bg-white text-gray-800 border border-gray-100">
                Xin chào {nguoiDung.hoTen}! Bạn cần tư vấn về gói cước, khuyến mãi hay dịch vụ gì ạ?
              </div>
            )}

            {danhSachTinNhan.map((chat) => {
              const laKhach = chat.loai === 'khach';
              return (
                <div key={chat.id} className={`flex flex-col ${laKhach ? 'self-end items-end' : 'self-start items-start'} max-w-[85%]`}>
                  <span className="text-[10px] text-gray-400 mb-1 ml-1">{chat.hoTen} • {chat.ngayTao}</span>
                  <div className={`p-3 rounded-2xl text-sm shadow-sm whitespace-pre-wrap ${
                    laKhach
                      ? 'bg-vnpt-blue text-white rounded-tr-none'
                      : 'bg-white text-gray-800 rounded-tl-none border border-gray-100'
                  }`}>
                    {chat.noiDung}
                  </div>
                </div>
              );
            })}

            {isTyping && aiDangBat(maChat) && (
              <span className="self-start text-xs text-gray-400">Trợ lý AI đang trả lời...</span>
            )}
            <div ref={chatEndRef} />
          </div>

          <div className="px-3 pb-2 pt-1 bg-white flex overflow-x-auto gap-2 no-scrollbar">
            {quickReplies.map((reply) => (
              <button
                key={reply}
                disabled={isTyping}
                onClick={() => handleGuiTinNhan(reply)}
                className="whitespace-nowrap px-3 py-1.5 bg-gray-100 text-vnpt-blue text-xs font-semibold rounded-full border border-gray-200 hover:bg-vnpt-blue hover:text-white transition-colors disabled:opacity-50"
              >
                {reply}
              </button>
            ))}
          </div>

          <form onSubmit={(e) => { e.preventDefault(); handleGuiTinNhan(noiDung); }} className="p-3 pt-0 border-t bg-white shrink-0 flex gap-2">
            <input
              required
              type="text"
              placeholder="Nhập tin nhắn..."
              className="flex-1 px-4 py-2 bg-gray-100 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-vnpt-blue"
              value={noiDung}
              onChange={(e) => setNoiDung(e.target.value)}
            />
            <button type="submit" disabled={isTyping} className="bg-vnpt-blue text-white w-10 h-10 rounded-full flex items-center justify-center hover:bg-vnpt-darkBlue transition-colors disabled:opacity-50">
              ➤
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
