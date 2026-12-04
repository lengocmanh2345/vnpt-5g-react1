import { useState, useEffect, useRef } from 'react';
import { layNguoiDung, docHoiThoai, themTinNhan, danhDauKhachDaXem, theoDoiThayDoi } from '../utils/chatStorage';

// Ô chat nổi cho khách chưa đăng nhập (khách vãng lai). Tin lưu trong MySQL, nhân viên trả lời ở trang Tư vấn.
export default function TuVanWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [noiDung, setNoiDung] = useState('');
  const [danhSachTinNhan, setDanhSachTinNhan] = useState([]);
  const chatEndRef = useRef(null);

  const nguoiDung = layNguoiDung();
  const tinCuoiId = danhSachTinNhan.at(-1)?.id;
  const soTinMoi = danhSachTinNhan.filter((t) => t.loai === 'admin' && !t.khachDaXem).length;

  useEffect(() => {
    const dongBo = () => {
      const ds = docHoiThoai(nguoiDung.maChat);
      setDanhSachTinNhan((cu) => (JSON.stringify(cu) === JSON.stringify(ds) ? cu : ds));
    };
    dongBo();
    return theoDoiThayDoi(dongBo);
  }, [nguoiDung.maChat]);

  // Đang mở khung chat thì tin của nhân viên được tính là đã xem
  useEffect(() => {
    if (isOpen) danhDauKhachDaXem(nguoiDung.maChat);
  }, [isOpen, soTinMoi, nguoiDung.maChat]);

  useEffect(() => {
    if (isOpen) chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [isOpen, tinCuoiId]);

  const handleGuiTinNhan = (text) => {
    const nd = layNguoiDung();
    if (!text.trim() || nd.loaiKhach !== 'GUEST') return;
    setNoiDung('');
    themTinNhan({
      sdt: nd.maChat,
      loaiKhach: nd.loaiKhach,
      hoTen: nd.hoTen,
      loai: 'khach',
      noiDung: text.trim(),
      trangThai: 'MOI',
      daDoc: false,
    });
  };

  if (nguoiDung.loaiKhach === 'THANH_VIEN') return null;

  return (
    <div className="noi-tren-thanh-duoi fixed bottom-6 right-4 md:right-6 z-50">
      <button onClick={() => setIsOpen(!isOpen)}
        className="relative bg-vnpt-orange text-white w-16 h-16 rounded-full shadow-[0_0_20px_rgba(243,112,33,0.5)] flex items-center justify-center text-3xl hover:scale-110 transition-transform animate-bounce">
        💬
        {!isOpen && soTinMoi > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold min-w-5 h-5 px-1 rounded-full flex items-center justify-center">{soTinMoi}</span>
        )}
      </button>

      {isOpen && (
        <div className="absolute bottom-20 right-0 w-[350px] max-w-[calc(100vw-2rem)] bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden flex flex-col h-[500px]">
          <div className="bg-gradient-to-r from-vnpt-blue to-vnpt-cyan p-4 text-white flex justify-between items-center shrink-0">
            <div>
              <h3 className="font-bold text-lg">Tư vấn VNPT</h3>
              <p className="text-xs text-blue-100">{nguoiDung.hoTen}</p>
              <p className="text-xs text-blue-100">Nhân viên sẽ phản hồi trong thời gian sớm nhất</p>
            </div>
            <button onClick={() => setIsOpen(false)} className="text-white hover:text-red-200 text-2xl font-bold leading-none">&times;</button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 bg-gray-50 flex flex-col gap-4">
            {danhSachTinNhan.length === 0 ? (
              <div className="self-start max-w-[85%] p-3 rounded-2xl rounded-tl-none text-sm bg-white text-gray-800 border border-gray-100">
                Xin chào! Bạn cần tư vấn về gói cước, khuyến mãi hay dịch vụ gì ạ?
              </div>
            ) : (
              danhSachTinNhan.map((chat) => {
                const laKhach = chat.loai === 'khach';
                const nguoiGui = laKhach ? 'Bạn' : chat.loai === 'bot' ? 'Trợ lý AI' : 'Nhân viên';
                return (
                  <div key={chat.id} className={`flex flex-col ${laKhach ? 'self-end items-end' : 'self-start items-start'} max-w-[85%]`}>
                    <span className="text-[10px] text-gray-400 mb-1 ml-1">{nguoiGui} • {chat.ngayTao}</span>
                    <div className={`p-3 rounded-2xl text-sm shadow-sm whitespace-pre-wrap break-words ${laKhach ? 'bg-vnpt-blue text-white rounded-tr-none' : 'bg-white text-gray-800 rounded-tl-none border border-gray-100'}`}>
                      {chat.noiDung}
                    </div>
                  </div>
                );
              })
            )}
            <div ref={chatEndRef} />
          </div>

          <form onSubmit={(e) => { e.preventDefault(); handleGuiTinNhan(noiDung); }} className="p-3 border-t bg-white shrink-0 flex gap-2">
            <input required type="text" placeholder="Nhập tin nhắn..." className="flex-1 px-4 py-2 bg-gray-100 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-vnpt-blue"
              value={noiDung} onChange={(e) => setNoiDung(e.target.value)} />
            <button type="submit" className="bg-vnpt-blue text-white w-10 h-10 rounded-full flex items-center justify-center hover:bg-vnpt-darkBlue transition-colors">➤</button>
          </form>
        </div>
      )}
    </div>
  );
}
