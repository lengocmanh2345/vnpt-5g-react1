import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminLayout from '../../components/AdminLayout';
import BoLocNgay from '../../components/BoLocNgay';
import { trongKhoang } from '../../utils/locNgay';
import {
  docTatCa, laGuest, aiDangBat, theoDoiThayDoi,
} from '../../utils/chatStorage';

const CAC_TAB = [
  { ma: 'THANH_VIEN', ten: '👤 Khách hàng' },
  { ma: 'GUEST', ten: '🕶️ Guest' },
];

const nhomCua = (maChat) => (laGuest(maChat) ? 'GUEST' : 'THANH_VIEN');

// Ngày của tin nhắn dạng dd/mm/yyyy để dùng với bộ lọc ngày
const ngayTin = (t) => {
  const d = new Date(t.thoiDiem);
  const hai = (n) => String(n).padStart(2, '0');
  return { ngayTao: `${hai(d.getDate())}/${hai(d.getMonth() + 1)}/${d.getFullYear()}` };
};

const tenNV = (tin) => tin.tenNhanVien || tin.hoTen;

const layNhanVien = (ds) => [...new Set(ds.filter((t) => t.loai === 'admin').map(tenNV))];

export default function QuanLyTuVanPage() {
  const [tatCaTin, setTatCaTin] = useState(docTatCa);
  const [tab, setTab] = useState('THANH_VIEN');
  const [selectedKhach, setSelectedKhach] = useState(null);
  const [ngayLoc, setNgayLoc] = useState({ tu: '', den: '' });
  const chatEndRef = useRef(null);
  const navigate = useNavigate();

  // Gom tin nhắn thành danh sách hội thoại
  const nhom = new Map();
  tatCaTin.forEach((t) => {
    if (!nhom.has(t.sdt)) nhom.set(t.sdt, []);
    nhom.get(t.sdt).push(t);
  });

  const danhSachKhach = [...nhom.entries()]
    .map(([maChat, ds]) => {
      const tinMoiNhat = ds.at(-1);
      const tinKhach = [...ds].reverse().find((t) => t.loai === 'khach');
      return {
        maChat,
        hoTen: laGuest(maChat) ? 'Khách ẩn danh' : tinKhach?.hoTen || 'Khách hàng',
        tinNhanCuoi: tinMoiNhat.noiDung,
        thoiGian: tinMoiNhat.ngayTao,
        choTraLoi: ds.some((t) => t.loai === 'khach' && t.trangThai === 'MOI'),
        nhanVien: layNhanVien(ds),
        batDau: ds[0].ngayTao,
        soTin: ds.length,
        timestamp: tinMoiNhat.thoiDiem || 0,
      };
    })
    .filter((k) => (!ngayLoc.tu && !ngayLoc.den) || (nhom.get(k.maChat) || []).some((t) => trongKhoang(ngayTin(t), ngayLoc.tu, ngayLoc.den)))
    .sort((a, b) => b.timestamp - a.timestamp);

  const danhSachTheoTab = danhSachKhach.filter((k) => nhomCua(k.maChat) === tab);
  const khachDangChon = danhSachKhach.find((k) => k.maChat === selectedKhach);
  const listTinNhan = nhom.get(selectedKhach) || [];
  const tinCuoiId = listTinNhan.at(-1)?.id;
  const batAI = selectedKhach ? aiDangBat(selectedKhach) : true;

  // Cập nhật trực tiếp
  useEffect(() => {
    let user = null;
    try { user = JSON.parse(localStorage.getItem('user') || 'null'); } catch { /* bỏ qua */ }
    if (!localStorage.getItem('token') || user?.role !== 'admin') {
      navigate('/admin/login');
      return undefined;
    }
    const dongBo = () => setTatCaTin(docTatCa());
    dongBo();
    return theoDoiThayDoi(dongBo);
  }, [navigate]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [selectedKhach, tinCuoiId]);

  const chuyenTab = (maTab) => {
    setTab(maTab);
    setSelectedKhach(null);
  };

  return (
    <AdminLayout>
      <div className="flex flex-wrap gap-3 justify-between items-center mb-4">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-800">Quản Lý Tư Vấn</h1>
        <span className="bg-blue-100 text-vnpt-blue font-bold px-3 md:px-4 py-1.5 md:py-2 rounded-xl text-sm md:text-base">
          {danhSachKhach.length} cuộc trò chuyện
        </span>
      </div>

      <div className="mb-4">
        <BoLocNgay nhan="Ngày nhắn tin:" tu={ngayLoc.tu} den={ngayLoc.den} onChange={setNgayLoc} />
        {(ngayLoc.tu || ngayLoc.den) && (
          <p className="text-xs text-gray-500 mt-2">Chỉ hiện các cuộc trò chuyện có tin nhắn trong khoảng ngày này. Mở một cuộc trò chuyện sẽ thấy toàn bộ tin nhắn.</p>
        )}
      </div>

      <div className="h-[calc(100dvh-220px)] md:h-[calc(100vh-260px)] min-h-[420px] flex bg-white rounded-2xl shadow-soft overflow-hidden">
        {/* Điện thoại: chỉ hiện một cột – danh sách, hoặc cuộc trò chuyện đang mở */}
        <div className={`${khachDangChon ? 'hidden md:flex' : 'flex'} w-full md:w-1/3 border-r border-gray-100 flex-col bg-gray-50`}>
          <div className="p-4 border-b bg-white">
            <div className="flex gap-2">
              {CAC_TAB.map((t) => {
                const ds = danhSachKhach.filter((k) => nhomCua(k.maChat) === t.ma);
                const dangCho = ds.filter((k) => k.choTraLoi).length;
                return (
                  <button
                    key={t.ma}
                    onClick={() => chuyenTab(t.ma)}
                    className={`flex-1 py-2 rounded-lg text-sm font-bold transition-colors ${
                      tab === t.ma ? 'bg-vnpt-blue text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {t.ten} ({ds.length})
                    {dangCho > 0 && (
                      <span className="ml-1 bg-red-500 text-white text-[10px] px-1.5 py-0.5 rounded-full">{dangCho}</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {danhSachTheoTab.length === 0 ? (
              <p className="text-center text-sm text-gray-400 mt-10">{ngayLoc.tu || ngayLoc.den ? 'Không có cuộc trò chuyện trong khoảng ngày này.' : 'Chưa có cuộc trò chuyện nào.'}</p>
            ) : (
              danhSachTheoTab.map((khach) => (
                <div
                  key={khach.maChat}
                  onClick={() => setSelectedKhach(khach.maChat)}
                  className={`p-4 border-b cursor-pointer transition-colors flex gap-3 ${
                    selectedKhach === khach.maChat ? 'bg-blue-50 border-l-4 border-l-vnpt-blue' : 'hover:bg-gray-100 border-l-4 border-l-transparent'
                  }`}
                >
                  <div className="w-10 h-10 rounded-full bg-vnpt-blue text-white flex items-center justify-center font-bold shrink-0">
                    {laGuest(khach.maChat) ? '?' : khach.hoTen.charAt(0)}
                  </div>
                  <div className="flex-1 overflow-hidden">
                    <h3 className="font-bold text-gray-800 text-sm truncate">{khach.hoTen}</h3>
                    <p className="text-xs text-vnpt-blue font-semibold">{khach.maChat}</p>
                    <p className={`text-xs truncate ${khach.choTraLoi ? 'font-bold text-gray-800' : 'text-gray-500'}`}>
                      {khach.tinNhanCuoi}
                    </p>
                    <p className="text-[10px] text-gray-500 truncate">
                      Nhân viên: {khach.nhanVien.join(', ') || 'Chưa có'}
                    </p>
                    <p className="text-[10px] text-gray-400">{khach.thoiGian}</p>
                  </div>
                  {khach.choTraLoi && <div className="w-2.5 h-2.5 rounded-full bg-red-500 shrink-0 self-center" />}
                </div>
              ))
            )}
          </div>
        </div>

        <div className={`${khachDangChon ? 'flex' : 'hidden md:flex'} w-full md:w-2/3 flex-col bg-white`}>
          {khachDangChon ? (
            <>
              <div className="p-4 border-b bg-white shadow-sm z-10">
                <div className="flex justify-between items-center gap-2 mb-3">
                  <button type="button" onClick={() => setSelectedKhach(null)} aria-label="Quay lại danh sách"
                    className="md:hidden -ml-2 w-9 h-9 shrink-0 rounded-full text-xl text-gray-600 hover:bg-gray-100">‹</button>
                  <h2 className="font-bold text-lg text-gray-800 truncate flex-1">{khachDangChon.hoTen}</h2>
                  <span className="bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-xs font-bold">👁️ Chỉ xem</span>
                </div>
                <dl className="grid grid-cols-2 gap-x-3 md:gap-x-4 gap-y-1 text-xs md:text-sm text-gray-700">
                  {[
                    ['Loại khách', laGuest(selectedKhach) ? 'Guest (ẩn danh)' : 'Khách hàng đã đăng nhập'],
                    [laGuest(selectedKhach) ? 'Mã Guest' : 'Số điện thoại', selectedKhach],
                    ['Nhân viên giao tiếp', khachDangChon.nhanVien.join(', ') || 'Chưa có'],
                    ['Trạng thái', khachDangChon.choTraLoi ? 'Chờ nhân viên trả lời' : 'Nhân viên đã trả lời'],
                    ['AI tự động', !laGuest(selectedKhach) ? 'Không áp dụng' : aiDangBat(selectedKhach) ? 'Đang bật' : 'Đang tắt'],
                    ['Số tin nhắn', khachDangChon.soTin],
                    ['Bắt đầu', khachDangChon.batDau],
                    ['Tin gần nhất', khachDangChon.thoiGian],
                  ].map(([nhan, giaTri]) => (
                    <div key={nhan}>
                      <dt className="inline text-gray-400">{nhan}: </dt>
                      <dd className="inline font-semibold">{giaTri}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="flex-1 overflow-y-auto p-6 bg-gray-50 flex flex-col gap-4">
                {listTinNhan.map((chat) => {
                  const isAdmin = chat.loai === 'admin';
                  const isBot = chat.loai === 'bot';
                  return (
                    <div key={chat.id} className={`flex flex-col ${isAdmin ? 'self-end items-end' : 'self-start items-start'} max-w-[70%]`}>
                      <span className="text-[10px] text-gray-400 mb-1 ml-1">
                        {isAdmin ? `Nhân viên: ${tenNV(chat).replace(/^Nhân viên /, '')}` : isBot ? 'Bot AI (Tự động)' : chat.hoTen}
                      </span>
                      <div className={`p-3 rounded-2xl text-sm shadow-sm whitespace-pre-wrap ${
                        isAdmin
                          ? 'bg-vnpt-blue text-white rounded-tr-none'
                          : isBot
                            ? 'bg-gray-200 text-gray-700 rounded-tl-none'
                            : 'bg-white text-gray-800 rounded-tl-none border border-gray-100'
                      }`}>
                        {chat.noiDung}
                      </div>
                      <span className="text-[10px] text-gray-400 mt-1 mr-1">{chat.ngayTao}</span>
                    </div>
                  );
                })}
                <div ref={chatEndRef} />
              </div>

            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-gray-400 bg-gray-50">
              <span className="text-6xl mb-4">💬</span>
              <h2 className="text-xl font-bold text-gray-500">Chọn một cuộc trò chuyện</h2>
            </div>
          )}
        </div>

      </div>
    </AdminLayout>
  );
}
