import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { layNguoiDung, docHoiThoai, themTinNhan, danhDauKhachDaXem, theoDoiThayDoi } from '../utils/chatStorage';

// Khung chat cho khách đã đăng nhập: chat 1:1 với nhân viên (dữ liệu lưu trong MySQL)
export default function HoTroChat({ onClose }) {
  const [noiDung, setNoiDung] = useState('');
  const [tinNhan, setTinNhan] = useState([]);
  const chatEndRef = useRef(null);
  const nguoiDung = layNguoiDung();
  const tinCuoi = tinNhan.at(-1);

  useEffect(() => {
    const dongBo = () => {
      const ds = docHoiThoai(nguoiDung.maChat);
      setTinNhan((cu) => (JSON.stringify(cu) === JSON.stringify(ds) ? cu : ds));
      // Đang mở khung chat thì tin của nhân viên được tính là đã xem
      if (document.visibilityState === 'visible') danhDauKhachDaXem(nguoiDung.maChat);
    };
    dongBo();
    return theoDoiThayDoi(dongBo);
  }, [nguoiDung.maChat]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [tinCuoi?.id]);

  useEffect(() => {
    const nhanPhim = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', nhanPhim);
    return () => window.removeEventListener('keydown', nhanPhim);
  }, [onClose]);

  const gui = (e) => {
    e.preventDefault();
    const nd = layNguoiDung();
    if (!noiDung.trim() || nd.loaiKhach !== 'THANH_VIEN') return;
    themTinNhan({
      sdt: nd.maChat,
      loaiKhach: nd.loaiKhach,
      hoTen: nd.hoTen,
      loai: 'khach',
      noiDung: noiDung.trim(),
      trangThai: 'MOI',
      daDoc: false,
    });
    setNoiDung('');
  };

  return createPortal(
    <div className="fixed inset-0 z-[100] bg-black/40 flex items-center justify-center p-2 md:p-6">
      <div role="dialog" aria-modal="true" aria-label="Hỗ trợ trực tuyến"
        className="bg-white w-full max-w-3xl h-[92vh] md:h-[85vh] rounded-3xl shadow-2xl overflow-hidden flex flex-col">
        <div className="bg-gradient-to-r from-vnpt-blue to-vnpt-cyan px-5 py-4 text-white flex justify-between items-center shrink-0">
          <div>
            <h3 className="font-bold text-xl">Hỗ trợ trực tuyến VNPT</h3>
            <p className="text-sm text-blue-100">{nguoiDung.hoTen} • {nguoiDung.maChat}</p>
          </div>
          <button onClick={onClose} aria-label="Đóng" className="text-3xl font-bold leading-none hover:text-red-200">&times;</button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto p-4 md:p-6 bg-gray-50 flex flex-col gap-4">
          {tinNhan.length === 0 ? (
            <p className="m-auto text-center text-gray-500">Xin chào {nguoiDung.hoTen}! Hãy gửi câu hỏi, nhân viên tư vấn sẽ trả lời bạn.</p>
          ) : (
            tinNhan.map((chat) => {
              const laKhach = chat.loai === 'khach';
              return (
                <div key={chat.id} className={`flex flex-col max-w-[80%] ${laKhach ? 'self-end items-end' : 'self-start items-start'}`}>
                  <span className="text-xs text-gray-400 mb-1">{laKhach ? 'Bạn' : 'Nhân viên'} • {chat.ngayTao}</span>
                  <div className={`p-3 rounded-2xl whitespace-pre-wrap break-words shadow-sm ${laKhach ? 'bg-vnpt-blue text-white rounded-tr-none' : 'bg-white text-gray-800 border border-gray-100 rounded-tl-none'}`}>
                    {chat.noiDung}
                  </div>
                </div>
              );
            })
          )}
          {tinCuoi?.loai === 'khach' && (
            <p className="self-end text-xs text-gray-400 -mt-2">Đã gửi • nhân viên sẽ phản hồi sớm</p>
          )}
          <div ref={chatEndRef} />
        </div>

        <form onSubmit={gui} className="p-4 border-t flex gap-3 shrink-0">
          <input autoFocus value={noiDung} onChange={(e) => setNoiDung(e.target.value)} placeholder="Nhập tin nhắn..."
            className="flex-1 min-w-0 px-4 py-3 bg-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-vnpt-blue" />
          <button type="submit" disabled={!noiDung.trim()} className="bg-vnpt-blue text-white px-6 py-3 rounded-xl font-bold hover:bg-vnpt-darkBlue disabled:opacity-50">Gửi ➤</button>
        </form>
      </div>
    </div>,
    document.body
  );
}
