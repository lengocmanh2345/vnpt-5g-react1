import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import TaoYeuCauTuChat from '../../components/TaoYeuCauTuChat';
import KhungTinNhan from '../../components/KhungTinNhan';
import { TieuDeNhanVien } from '../../components/NhanVienKhung';
import {
  IconTimKiem, IconDienThoai, IconTraChat, IconTaoYeuCau, IconGui, IconCuoiDai,
  IconTiaSet, IconMuiTenXuong, IconBoLoc, IconBangYeuCau,
} from '../../components/BieuTuong';
import { docYeuCau, theoDoiYeuCau, daKetThuc } from '../../utils/yeuCau';
import { layNhanVien, dangXuatNhanVien, TRANG_DANG_NHAP } from '../../utils/auth';
import {
  docTatCa, themTinNhan, danhDauDaDoc, danhDauDaPhanHoi, laGuest,
  aiDangBat, datCheDoAI, theoDoiThayDoi,
} from '../../utils/chatStorage';
import { layPhuTrach, chatCuaToiHoacTrong, nhanChat, traChat } from '../../utils/nhanChat';
import '../../components/nhanvien.css';

const CAC_TAB = [
  { ma: 'THANH_VIEN', ten: 'Khách hàng' },
  { ma: 'GUEST', ten: 'Guest' },
];

const BO_LOC_TRANG_THAI = [
  { ma: 'TAT_CA', ten: 'Tất cả', cham: '' },
  { ma: 'CHO_NHAN', ten: 'Chờ nhận', cham: 'bg-orange-500' },
  { ma: 'CUA_TOI', ten: 'Của tôi', cham: 'bg-blue-500' },
  { ma: 'CHUA_DOC', ten: 'Chưa đọc', cham: 'bg-red-500' },
];

const CAU_TRA_LOI_NHANH = [
  'Dạ chào anh/chị, em là nhân viên tư vấn VNPT Kiến An, em có thể giúp gì cho anh/chị ạ?',
  'Anh/chị vui lòng cho em xin số điện thoại để tiện hỗ trợ ạ.',
  'Em đã ghi nhận yêu cầu, bên em sẽ liên hệ lại với anh/chị trong thời gian sớm nhất ạ.',
  'Cảm ơn anh/chị đã liên hệ VNPT Kiến An. Chúc anh/chị một ngày tốt lành ạ.',
];

const BIEU_CAM_XUC = ['👍', '😊', '🙏', '❤️', '👌', '🎉', '😅', '🤝'];

const nhomCua = (maChat) => (laGuest(maChat) ? 'GUEST' : 'THANH_VIEN');

const NUT_ICON = 'w-9 h-9 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-blue-600 flex items-center justify-center transition-colors';
const NUT_NHO = 'w-9 h-9 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-blue-600 flex items-center justify-center transition-colors';

// Mỗi khách một màu nhạt cố định theo mã chat
const MAU_AVATAR = [
  'bg-blue-50 text-blue-700',
  'bg-teal-50 text-teal-700',
  'bg-violet-50 text-violet-700',
  'bg-amber-50 text-amber-700',
  'bg-rose-50 text-rose-700',
];
const mauAvatar = (ma) => MAU_AVATAR[[...String(ma)].reduce((t, c) => t + c.charCodeAt(0), 0) % MAU_AVATAR.length];

function AnhDaiDien({ khach, co = 'w-10 h-10' }) {
  return (
    <div aria-hidden="true" className={`${co} rounded-full ${mauAvatar(khach.maChat)} flex items-center justify-center font-bold shrink-0`}>
      {laGuest(khach.maChat) ? '?' : khach.hoTen.charAt(0).toUpperCase()}
    </div>
  );
}

// Hôm nay thì hiện giờ, ngày khác thì hiện ngày/tháng
const gioNgan = (ts) => {
  if (!ts) return '';
  const d = new Date(ts);
  const hai = (n) => String(n).padStart(2, '0');
  return d.toDateString() === new Date().toDateString()
    ? `${hai(d.getHours())}:${hai(d.getMinutes())}`
    : `${hai(d.getDate())}/${hai(d.getMonth() + 1)}`;
};

// Đơn được giao cho nhân viên mà chưa liên hệ khách
const demDonMoi = () => {
  const taiKhoan = layNhanVien()?.taiKhoan;
  return docYeuCau().filter((y) => y.phanCong?.taiKhoan === taiKhoan
    && (y.trangThai === 'CHO_XU_LY' || (y.boSung?.daBoSung && !daKetThuc(y.trangThai)))).length;
};

export default function TuVanNhanVienPage() {
  const navigate = useNavigate();
  const tenNhanVien = layNhanVien()?.hoTen || '';
  const taiKhoan = layNhanVien()?.taiKhoan;
  const [tatCaTin, setTatCaTin] = useState(docTatCa);
  const [tab, setTab] = useState('THANH_VIEN');
  const [boLoc, setBoLoc] = useState('TAT_CA');
  const [selectedKhach, setSelectedKhach] = useState(null);
  const [banNhap, setBanNhap] = useState({}); // bản nháp riêng cho từng khách
  const [tuKhoa, setTuKhoa] = useState('');
  const [moMenu, setMoMenu] = useState(null); // null | 'nhanh' | 'emoji'
  const [xaDay, setXaDay] = useState(false); // đang cuộn xa cuối cuộc trò chuyện
  const chatEndRef = useRef(null);
  const oNhapRef = useRef(null);
  const [sdtTaoDon, setSdtTaoDon] = useState(null);
  const [donMoi, setDonMoi] = useState(demDonMoi);

  useEffect(() => theoDoiYeuCau(() => setDonMoi(demDonMoi())), []);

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
        thoiGian: gioNgan(tinMoiNhat.thoiDiem),
        chuaDoc: chatCuaToiHoacTrong(maChat, taiKhoan)
          ? ds.filter((t) => t.loai === 'khach' && t.daDoc === false).length
          : 0,
        phuTrach: layPhuTrach(maChat),
        timestamp: tinMoiNhat.thoiDiem || 0,
      };
    })
    .sort((a, b) => b.timestamp - a.timestamp);

  const danhSachTheoTab = danhSachKhach.filter((k) => nhomCua(k.maChat) === tab);
  const tim = tuKhoa.trim().toLowerCase();

  const demBoLoc = {
    TAT_CA: danhSachTheoTab.length,
    CHO_NHAN: danhSachTheoTab.filter((k) => !k.phuTrach).length,
    CUA_TOI: danhSachTheoTab.filter((k) => k.phuTrach?.taiKhoan === taiKhoan).length,
    CHUA_DOC: danhSachTheoTab.filter((k) => k.chuaDoc > 0).length,
  };

  const danhSachHienThi = danhSachTheoTab.filter((k) => {
    if (tim && !`${k.hoTen} ${k.maChat}`.toLowerCase().includes(tim)) return false;
    if (boLoc === 'CHO_NHAN') return !k.phuTrach;
    if (boLoc === 'CUA_TOI') return k.phuTrach?.taiKhoan === taiKhoan;
    if (boLoc === 'CHUA_DOC') return k.chuaDoc > 0;
    return true;
  });

  const khachDangChon = danhSachKhach.find((k) => k.maChat === selectedKhach);
  const listTinNhan = nhom.get(selectedKhach) || [];
  const tinCuoiId = listTinNhan.at(-1)?.id;
  const batAI = selectedKhach ? aiDangBat(selectedKhach) : true;
  const phuTrach = khachDangChon?.phuTrach;
  const laCuaToi = !!phuTrach && phuTrach.taiKhoan === taiKhoan;
  const banNhapHienTai = banNhap[selectedKhach] || '';

  useEffect(() => {
    const dongBo = () => setTatCaTin(docTatCa());
    dongBo();
    return theoDoiThayDoi(dongBo);
  }, []);

  // Đang mở chat của mình thì đánh dấu đã đọc
  useEffect(() => {
    if (laCuaToi && selectedKhach && document.visibilityState === 'visible') danhDauDaDoc(selectedKhach);
  }, [laCuaToi, selectedKhach, tatCaTin]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [selectedKhach, tinCuoiId]);

  const chuyenTab = (maTab) => {
    setTab(maTab);
    setSelectedKhach(null);
    setMoMenu(null);
  };

  const chonKhach = (maChat) => {
    setSelectedKhach(maChat);
    setMoMenu(null);
  };

  const xoaBoLoc = () => {
    setTuKhoa('');
    setBoLoc('TAT_CA');
  };

  const dangPhuTrach = () => {
    const nv = layNhanVien();
    const dung = !!nv && layPhuTrach(selectedKhach)?.taiKhoan === nv.taiKhoan;
    if (!dung) {
      window.alert('Bạn không còn phụ trách cuộc chat này.');
      setTatCaTin(docTatCa());
    }
    return dung;
  };

  const nhan = () => {
    const nv = layNhanVien();
    if (!nv) return;
    const loi = nhanChat(selectedKhach, nv);
    if (loi) window.alert(loi);
    setTatCaTin(docTatCa());
  };

  const tra = () => {
    if (!dangPhuTrach() || !window.confirm('Trả lại cuộc chat này để nhân viên khác nhận?')) return;
    traChat(selectedKhach, layNhanVien());
    if (laGuest(selectedKhach)) datCheDoAI(selectedKhach, true);
    setSdtTaoDon(null);
    setTatCaTin(docTatCa());
  };

  const doiCheDoAI = () => {
    if (!dangPhuTrach()) return;
    datCheDoAI(selectedKhach, !batAI);
    setTatCaTin(docTatCa());
  };

  const sauKhiTaoDon = (maYeuCau, tenGoi) => {
    themTinNhan({
      sdt: sdtTaoDon,
      loaiKhach: 'THANH_VIEN',
      hoTen: `Nhân viên ${tenNhanVien}`,
      tenNhanVien,
      loai: 'admin',
      noiDung: `Yêu cầu đăng ký gói "${tenGoi}" đã được tạo. Mã yêu cầu: ${maYeuCau}. Bạn xem tiến trình ở mục Tài khoản.`,
    });
    danhDauDaPhanHoi(sdtTaoDon);
    setTatCaTin(docTatCa());
    setDonMoi(demDonMoi());
    setSdtTaoDon(null);
  };

  // Trả về true nếu gửi được
  const guiTin = (chu) => {
    const noiDung = chu.trim();
    if (!noiDung || !selectedKhach || !dangPhuTrach()) return false;

    datCheDoAI(selectedKhach, false); // Nhân viên trả lời thì chuyển sang chat 1:1
    themTinNhan({
      sdt: selectedKhach,
      loaiKhach: nhomCua(selectedKhach),
      hoTen: `Nhân viên ${tenNhanVien}`,
      tenNhanVien,
      loai: 'admin',
      noiDung,
    });
    danhDauDaPhanHoi(selectedKhach);
    setTatCaTin(docTatCa());
    return true;
  };

  const handleGuiTraLoi = (e) => {
    e.preventDefault();
    if (guiTin(banNhapHienTai)) setBanNhap((cu) => ({ ...cu, [selectedKhach]: '' }));
    setMoMenu(null);
  };

  // Đưa chữ vào ô nhập: câu nhanh thay bản nháp, emoji thì nối thêm
  const datBanNhap = (chu, noiThem) => {
    setBanNhap((cu) => ({ ...cu, [selectedKhach]: noiThem ? `${cu[selectedKhach] || ''}${chu}` : chu }));
    setMoMenu(null);
    oNhapRef.current?.focus();
  };

  const khiCuon = (e) => {
    const el = e.currentTarget;
    setXaDay(el.scrollHeight - el.scrollTop - el.clientHeight > 120);
  };

  const dangXuat = () => {
    dangXuatNhanVien();
    navigate(TRANG_DANG_NHAP, { replace: true });
  };

  return (
    <div className="h-[100dvh] flex flex-col bg-slate-50 text-slate-800">
      <TieuDeNhanVien
        tieuDe="Tư vấn trực tuyến VNPT"
        tenNhanVien={tenNhanVien}
        chuyenDen={{ to: '/xu-ly-yeu-cau', nhan: 'Yêu cầu', icon: <IconBangYeuCau />, soMoi: donMoi }}
        onDangXuat={dangXuat}
      />

      <div className="flex-1 min-h-0 flex overflow-hidden">
        {/* Cột danh sách hội thoại. Điện thoại: chỉ hiện một cột – danh sách hoặc cuộc trò chuyện đang mở */}
        <aside className={`${khachDangChon ? 'hidden md:flex' : 'flex'} w-full md:w-1/3 md:min-w-[280px] md:max-w-sm border-r border-slate-200 flex-col bg-white`}>
          <div className="p-4 pb-3 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">Đoạn chat</h2>
              <button
                type="button"
                onClick={xoaBoLoc}
                disabled={!tim && boLoc === 'TAT_CA'}
                title="Xóa bộ lọc"
                aria-label="Xóa bộ lọc"
                className="w-8 h-8 rounded-lg text-slate-500 hover:bg-slate-100 disabled:opacity-40 disabled:hover:bg-transparent flex items-center justify-center"
              >
                <IconBoLoc />
              </button>
            </div>

            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"><IconTimKiem co={16} /></span>
              <input
                type="search"
                value={tuKhoa}
                onChange={(e) => setTuKhoa(e.target.value)}
                placeholder="Tìm tên, SĐT, mã guest..."
                aria-label="Tìm đoạn chat"
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 bg-white text-sm placeholder:text-slate-400 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            {/* Tab Khách hàng / Guest */}
            <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100">
              {CAC_TAB.map((t) => {
                const ds = danhSachKhach.filter((k) => nhomCua(k.maChat) === t.ma);
                const chuaDoc = ds.reduce((tong, k) => tong + k.chuaDoc, 0);
                const dangChon = tab === t.ma;
                return (
                  <button
                    key={t.ma}
                    onClick={() => chuyenTab(t.ma)}
                    className={`py-1.5 px-2 rounded-lg text-sm font-semibold transition-all flex items-center justify-center gap-1.5 ${
                      dangChon ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {t.ten}
                    <span className={dangChon ? 'text-blue-600' : ''}>({ds.length})</span>
                    {chuaDoc > 0 && (
                      <span className="bg-red-500 text-white text-[10px] px-1.5 rounded-full leading-4">{chuaDoc}</span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Bộ lọc trạng thái */}
            <div className="flex items-center gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {BO_LOC_TRANG_THAI.map((item) => {
                const active = boLoc === item.ma;
                const so = demBoLoc[item.ma];
                return (
                  <button
                    key={item.ma}
                    type="button"
                    onClick={() => setBoLoc(item.ma)}
                    aria-pressed={active}
                    className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold transition-colors ${
                      active ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {item.cham && <span className={`w-1.5 h-1.5 rounded-full ${item.cham}`} />}
                    {item.ten}{item.ma !== 'TAT_CA' && so > 0 ? ` (${so})` : ''}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto border-t border-slate-100">
            {danhSachHienThi.length === 0 ? (
              <div className="text-center mt-12 px-4">
                <p className="text-sm font-medium text-slate-500">
                  {tim || boLoc !== 'TAT_CA' ? 'Không có đoạn chat phù hợp bộ lọc.' : 'Chưa có cuộc trò chuyện nào.'}
                </p>
              </div>
            ) : (
              danhSachHienThi.map((khach) => {
                const dangChon = selectedKhach === khach.maChat;
                const cuaToi = khach.phuTrach?.taiKhoan === taiKhoan;
                return (
                  <div
                    key={khach.maChat}
                    onClick={() => chonKhach(khach.maChat)}
                    className={`px-4 py-3 border-b border-slate-100 border-l-[3px] cursor-pointer transition-colors flex items-start gap-3 ${
                      dangChon ? 'bg-blue-50 border-l-blue-600' : 'border-l-transparent hover:bg-slate-50'
                    }`}
                  >
                    <AnhDaiDien khach={khach} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className={`text-sm text-slate-900 truncate ${khach.chuaDoc ? 'font-extrabold' : 'font-semibold'}`}>{khach.hoTen}</h3>
                        <span className="text-xs text-slate-400 shrink-0">{khach.thoiGian}</span>
                      </div>
                      <div className="flex items-center justify-between gap-2 mt-0.5">
                        <p className={`text-sm truncate ${khach.chuaDoc ? 'font-semibold text-slate-800' : 'text-slate-500'}`}>{khach.tinNhanCuoi}</p>
                        {khach.chuaDoc > 0 && (
                          <span aria-label={`${khach.chuaDoc} tin chưa đọc`} className="shrink-0 min-w-[18px] px-1 text-center text-[10px] leading-[18px] font-bold rounded-full bg-blue-600 text-white">
                            {khach.chuaDoc}
                          </span>
                        )}
                      </div>
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-400 min-w-0">
                        <span className={`shrink-0 px-1.5 py-0.5 rounded font-semibold text-[11px] ${
                          !khach.phuTrach ? 'bg-orange-50 text-orange-700' : cuaToi ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                        }`}>
                          {!khach.phuTrach ? 'Chờ nhận' : cuaToi ? 'Bạn phụ trách' : `${khach.phuTrach.hoTen} phụ trách`}
                        </span>
                        <span className="truncate">{khach.maChat}</span>
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </aside>

        {/* Khu vực hội thoại */}
        <main className={`${khachDangChon ? 'flex' : 'hidden md:flex'} flex-1 min-w-0 flex-col bg-white`}>
          {khachDangChon ? (
            <>
              <div className="px-3 md:px-5 py-3 border-b border-slate-200 flex justify-between items-center gap-2 md:gap-3 bg-white">
                <div className="flex items-center gap-2 md:gap-3 min-w-0">
                  <button type="button" onClick={() => setSelectedKhach(null)} aria-label="Quay lại danh sách"
                    className="md:hidden w-8 h-8 -ml-1 shrink-0 rounded-full text-2xl leading-none text-slate-600 hover:bg-slate-100">‹</button>
                  <AnhDaiDien khach={khachDangChon} co="w-10 h-10" />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 min-w-0">
                      <h2 className="font-bold text-slate-900 truncate">{khachDangChon.hoTen}</h2>
                      <span className={`shrink-0 px-2 py-0.5 rounded-full text-xs font-semibold ${
                        !phuTrach ? 'bg-orange-50 text-orange-700' : laCuaToi ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                      }`}>
                        {!phuTrach ? 'Chờ nhận' : laCuaToi ? 'Bạn phụ trách' : `${phuTrach.hoTen} phụ trách`}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 truncate">
                      {laGuest(selectedKhach) ? `Mã: ${selectedKhach}` : selectedKhach}
                      {khachDangChon.thoiGian && ` · Tin gần nhất ${khachDangChon.thoiGian}`}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {laCuaToi && laGuest(selectedKhach) && (
                    <button onClick={doiCheDoAI} className={`${NUT_ICON} w-auto px-3 text-xs font-semibold`}>
                      {batAI ? 'AI: Bật' : 'AI: Tắt'}
                    </button>
                  )}
                  {laCuaToi && !laGuest(selectedKhach) && (
                    <>
                      <button onClick={() => setSdtTaoDon(selectedKhach)} title="Tạo yêu cầu" aria-label="Tạo yêu cầu" className={NUT_ICON}>
                        <IconTaoYeuCau />
                      </button>
                      <a href={`tel:${selectedKhach}`} title="Gọi điện" aria-label="Gọi điện" className={NUT_ICON}>
                        <IconDienThoai />
                      </a>
                    </>
                  )}
                  {laCuaToi && (
                    <button onClick={tra} title="Trả chat cho người khác" aria-label="Trả chat" className={NUT_ICON}>
                      <IconTraChat />
                    </button>
                  )}
                </div>
              </div>

              <div className="relative flex-1 min-h-0 bg-slate-50">
                <div onScroll={khiCuon} className="h-full overflow-y-auto px-5 py-3">
                  <KhungTinNhan
                    danhSach={listTinNhan}
                    coDaXem={!laGuest(selectedKhach)}
                    anhKhach={<AnhDaiDien khach={khachDangChon} co="w-8 h-8" />}
                  />
                  <div ref={chatEndRef} />
                </div>
                {xaDay && (
                  <button
                    type="button"
                    onClick={() => chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })}
                    aria-label="Cuộn xuống tin mới nhất"
                    title="Xuống tin mới nhất"
                    className="absolute bottom-4 left-1/2 -translate-x-1/2 w-10 h-10 rounded-full bg-slate-900 text-white shadow-lg flex items-center justify-center hover:bg-slate-700 transition-colors"
                  >
                    <IconMuiTenXuong />
                  </button>
                )}
              </div>

              {!phuTrach && (
                <div className="p-4 border-t border-slate-200 bg-white text-center">
                  <button
                    type="button"
                    onClick={nhan}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-7 py-2.5 rounded-lg text-sm font-semibold transition-colors"
                  >
                    Nhận chat để trả lời
                  </button>
                </div>
              )}

              {phuTrach && !laCuaToi && (
                <p className="p-3.5 border-t border-slate-200 bg-slate-50 text-center text-sm font-medium text-slate-500">
                  {phuTrach.hoTen} đang phụ trách cuộc trò chuyện này.
                </p>
              )}

              {laCuaToi && (
                <form onSubmit={handleGuiTraLoi} className="relative px-4 py-3 border-t border-slate-200 bg-white">
                  {moMenu && <div className="fixed inset-0 z-10" onClick={() => setMoMenu(null)} />}

                  {moMenu === 'nhanh' && (
                    <div className="absolute z-20 bottom-full left-4 mb-2 w-96 max-w-[calc(100%-2rem)] bg-white border border-slate-200 rounded-xl shadow-lg p-1.5">
                      <p className="px-3 py-1.5 text-xs font-semibold text-slate-400">Câu trả lời nhanh</p>
                      {CAU_TRA_LOI_NHANH.map((c) => (
                        <button key={c} type="button" onClick={() => datBanNhap(c, false)}
                          className="block w-full text-left text-sm text-slate-700 px-3 py-2 rounded-lg hover:bg-slate-50">
                          {c}
                        </button>
                      ))}
                    </div>
                  )}
                  {moMenu === 'emoji' && (
                    <div className="absolute z-20 bottom-full right-16 mb-2 grid grid-cols-4 gap-1 bg-white border border-slate-200 rounded-xl shadow-lg p-2">
                      {BIEU_CAM_XUC.map((e) => (
                        <button key={e} type="button" onClick={() => datBanNhap(e, true)}
                          className="w-10 h-10 text-xl rounded-lg hover:bg-slate-100">
                          {e}
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="relative z-20 flex items-center gap-1 border border-slate-200 rounded-xl px-2 py-1.5 bg-white focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-500/20">
                    <button type="button" onClick={() => setMoMenu(moMenu === 'nhanh' ? null : 'nhanh')}
                      title="Câu trả lời nhanh" aria-label="Câu trả lời nhanh" className={NUT_NHO}>
                      <IconTiaSet />
                    </button>
                    <input
                      ref={oNhapRef}
                      type="text"
                      placeholder="Nhập tin nhắn phản hồi..."
                      aria-label="Nhập tin nhắn trả lời khách hàng"
                      autoComplete="off"
                      className="flex-1 min-w-0 px-2 py-1.5 bg-transparent text-sm text-slate-800 placeholder:text-slate-400 outline-none"
                      value={banNhapHienTai}
                      onChange={(e) => setBanNhap((cu) => ({ ...cu, [selectedKhach]: e.target.value }))}
                    />
                    <button type="button" onClick={() => setMoMenu(moMenu === 'emoji' ? null : 'emoji')}
                      title="Biểu tượng cảm xúc" aria-label="Biểu tượng cảm xúc" className={NUT_NHO}>
                      <IconCuoiDai />
                    </button>
                    <button
                      type="submit"
                      disabled={!banNhapHienTai.trim()}
                      aria-label="Gửi"
                      className="w-10 h-10 rounded-lg bg-blue-600 text-white flex items-center justify-center hover:bg-blue-700 transition-colors disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed"
                    >
                      <IconGui />
                    </button>
                  </div>
                </form>
              )}
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-6 bg-slate-50">
              <h2 className="text-lg font-bold text-slate-700">Chọn một cuộc trò chuyện</h2>
              <p className="text-sm text-slate-500 mt-1.5">Chọn khách hàng ở danh sách bên trái để xem nội dung và hỗ trợ.</p>
            </div>
          )}
        </main>
      </div>

      {sdtTaoDon && (
        <TaoYeuCauTuChat sdt={sdtTaoDon} onClose={() => setSdtTaoDon(null)} onTaoXong={sauKhiTaoDon} />
      )}
    </div>
  );
}
