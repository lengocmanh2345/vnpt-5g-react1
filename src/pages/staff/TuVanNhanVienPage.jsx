import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import NutChuyenTrang from '../../components/NutChuyenTrang';
import TaoYeuCauTuChat from '../../components/TaoYeuCauTuChat';
import KhungTinNhan from '../../components/KhungTinNhan';
import { docYeuCau, theoDoiYeuCau, daKetThuc } from '../../utils/yeuCau';
import { layNhanVien, dangXuatNhanVien, TRANG_DANG_NHAP } from '../../utils/auth';
import {
  docTatCa, themTinNhan, danhDauDaDoc, danhDauDaPhanHoi, laGuest,
  aiDangBat, datCheDoAI, theoDoiThayDoi,
} from '../../utils/chatStorage';
import { layPhuTrach, chatCuaToiHoacTrong, nhanChat, traChat } from '../../utils/nhanChat';
import '../../components/nhanvien.css';

const CAC_TAB = [
  { ma: 'THANH_VIEN', ten: '👤 Khách hàng' },
  { ma: 'GUEST', ten: '🕶️ Guest' },
];

const BO_LOC_TRANG_THAI = [
  { ma: 'TAT_CA', ten: 'Tất cả' },
  { ma: 'CHO_NHAN', ten: 'Chờ nhận' },
  { ma: 'CUA_TOI', ten: 'Của tôi' },
  { ma: 'CHUA_DOC', ten: 'Chưa đọc' },
];

const nhomCua = (maChat) => (laGuest(maChat) ? 'GUEST' : 'THANH_VIEN');

const NUT_TRON = 'w-9 h-9 rounded-full bg-slate-100 hover:bg-blue-50 hover:text-blue-600 text-base flex items-center justify-center transition-colors';

// Mỗi khách có một màu ảnh đại diện riêng, cố định theo mã chat
const MAU_AVATAR = [
  'from-sky-500 to-blue-600',
  'from-blue-500 to-indigo-500',
  'from-cyan-500 to-blue-600',
  'from-violet-500 to-indigo-600',
  'from-teal-500 to-cyan-600',
];
const mauAvatar = (ma) => MAU_AVATAR[[...String(ma)].reduce((t, c) => t + c.charCodeAt(0), 0) % MAU_AVATAR.length];

function AnhDaiDien({ khach, co = 'w-11 h-11' }) {
  return (
    <div
      aria-hidden="true"
      className={`${co} rounded-full bg-gradient-to-br ${mauAvatar(khach.maChat)} text-white flex items-center justify-center font-bold shrink-0 shadow-xs`}
    >
      {laGuest(khach.maChat) ? '👻' : khach.hoTen.charAt(0).toUpperCase()}
    </div>
  );
}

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
  const [banNhap, setBanNhap] = useState({});
  const [tuKhoa, setTuKhoa] = useState('');
  const chatEndRef = useRef(null);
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
        thoiGian: tinMoiNhat.ngayTao,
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
    CHUA_DOC: danhSachTheoTab.reduce((tong, k) => tong + k.chuaDoc, 0),
  };

  const danhSachHienThi = danhSachTheoTab.filter((k) => {
    const khopTim = !tim || `${k.hoTen} ${k.maChat}`.toLowerCase().includes(tim);
    if (!khopTim) return false;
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

  useEffect(() => {
    const dongBo = () => setTatCaTin(docTatCa());
    dongBo();
    return theoDoiThayDoi(dongBo);
  }, []);

  useEffect(() => {
    if (laCuaToi && selectedKhach && document.visibilityState === 'visible') danhDauDaDoc(selectedKhach);
  }, [laCuaToi, selectedKhach, tatCaTin]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [selectedKhach, tinCuoiId]);

  const chuyenTab = (maTab) => {
    setTab(maTab);
    setSelectedKhach(null);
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

  const guiTin = (chu) => {
    const noiDung = chu.trim();
    if (!noiDung || !selectedKhach || !dangPhuTrach()) return false;

    datCheDoAI(selectedKhach, false);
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
    if (guiTin(banNhap[selectedKhach] || '')) setBanNhap((cu) => ({ ...cu, [selectedKhach]: '' }));
  };

  const dangXuat = () => {
    dangXuatNhanVien();
    navigate(TRANG_DANG_NHAP, { replace: true });
  };

  return (
    <div className="h-screen flex flex-col bg-slate-50 text-slate-800">
      {/* Header đơn gọn, hiện đại */}
      <header className="h-15 bg-white border-b border-slate-200/80 px-5 flex justify-between items-center gap-3 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <span
            aria-hidden="true"
            className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center text-lg shrink-0 shadow-xs"
          >
            🎧
          </span>
          <div className="min-w-0">
            <h1 className="font-bold text-[15px] text-slate-900 leading-tight truncate">
              Tư vấn trực tuyến VNPT
            </h1>
            <p className="text-xs text-slate-500 truncate">
              Xin chào {tenNhanVien} · Sẵn sàng hỗ trợ khách hàng
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 text-sm shrink-0">
          <NutChuyenTrang to="/xu-ly-yeu-cau" soMoi={donMoi}>
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-blue-50 text-blue-700 hover:bg-blue-100 font-semibold transition-colors">
              <span>📋 Yêu cầu</span>
              {donMoi > 0 && (
                <span className="px-1.5 py-0.5 text-[11px] font-bold rounded-full bg-blue-600 text-white leading-none">
                  {donMoi}
                </span>
              )}
            </span>
          </NutChuyenTrang>
          <button
            onClick={dangXuat}
            className="px-3.5 py-1.5 rounded-full border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-medium transition-colors"
          >
            Đăng xuất
          </button>
        </div>
      </header>

      {/* Khu vực làm việc chính */}
      <div className="flex-1 min-h-0 flex overflow-hidden">
        {/* Cột danh sách hội thoại */}
        <aside className="w-1/3 max-w-sm border-r border-slate-200/80 flex flex-col bg-white">
          <div className="p-3.5 pb-2.5 border-b border-slate-100 space-y-2.5">
            <div className="flex items-center justify-between px-0.5">
              <h2 className="text-lg font-extrabold text-slate-900 tracking-tight">Đoạn chat</h2>
              <span className="text-xs font-medium text-slate-400">
                {danhSachHienThi.length} hội thoại
              </span>
            </div>

            <input
              type="search"
              value={tuKhoa}
              onChange={(e) => setTuKhoa(e.target.value)}
              placeholder="🔍 Tìm tên, SĐT, mã guest..."
              aria-label="Tìm đoạn chat"
              className="w-full px-3.5 py-2 rounded-full bg-slate-100 text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:bg-white focus:ring-2 focus:ring-blue-500/30 border border-transparent focus:border-blue-400 transition-all"
            />

            {/* Tab Khách hàng / Guest */}
            <div className="grid grid-cols-2 gap-1 p-1 rounded-full bg-slate-100">
              {CAC_TAB.map((t) => {
                const ds = danhSachKhach.filter((k) => nhomCua(k.maChat) === t.ma);
                const chuaDoc = ds.reduce((tong, k) => tong + k.chuaDoc, 0);
                const dangChon = tab === t.ma;
                return (
                  <button
                    key={t.ma}
                    onClick={() => chuyenTab(t.ma)}
                    className={`py-1.5 px-2.5 rounded-full text-xs font-bold transition-all flex items-center justify-center gap-1 ${
                      dangChon
                        ? 'bg-white text-blue-600 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <span>{t.ten}</span>
                    <span className="text-[11px] opacity-75">({ds.length})</span>
                    {chuaDoc > 0 && (
                      <span className="bg-blue-600 text-white text-[10px] px-1.5 py-0.2 rounded-full">
                        {chuaDoc}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Bộ lọc trạng thái tích hợp gọn trong cột chat */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
              {BO_LOC_TRANG_THAI.map((item) => {
                const active = boLoc === item.ma;
                const so = demBoLoc[item.ma] ?? 0;
                return (
                  <button
                    key={item.ma}
                    type="button"
                    onClick={() => setBoLoc(item.ma)}
                    className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors ${
                      active
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                    }`}
                  >
                    {item.ten} {so > 0 ? `(${so})` : ''}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto py-1.5">
            {danhSachHienThi.length === 0 ? (
              <div className="text-center mt-12 px-4">
                <span aria-hidden="true" className="nv-bay inline-block text-4xl">📭</span>
                <p className="text-sm font-medium text-slate-500 mt-2.5">
                  {tim || boLoc !== 'TAT_CA'
                    ? 'Không có đoạn chat phù hợp bộ lọc.'
                    : 'Chưa có cuộc trò chuyện nào.'}
                </p>
              </div>
            ) : (
              danhSachHienThi.map((khach) => {
                const isSelected = selectedKhach === khach.maChat;
                return (
                  <div
                    key={khach.maChat}
                    onClick={() => setSelectedKhach(khach.maChat)}
                    className={`mx-2 mb-1 px-3 py-2.5 rounded-2xl cursor-pointer transition-colors flex items-center gap-3 ${
                      isSelected
                        ? 'bg-blue-50/90 ring-1 ring-blue-200/80'
                        : 'hover:bg-slate-50'
                    }`}
                  >
                    <AnhDaiDien khach={khach} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className={`text-sm text-slate-900 truncate ${khach.chuaDoc ? 'font-extrabold' : 'font-semibold'}`}>
                          {khach.hoTen}
                        </h3>
                        {khach.thoiGian && (
                          <span className="text-[11px] text-slate-400 shrink-0">{khach.thoiGian}</span>
                        )}
                      </div>
                      <p className={`text-xs truncate mt-0.5 ${khach.chuaDoc ? 'font-bold text-slate-800' : 'text-slate-500'}`}>
                        {khach.tinNhanCuoi}
                      </p>
                      <p className="text-[11px] text-slate-400 truncate mt-0.5">
                        <span
                          className={`font-semibold ${
                            !khach.phuTrach
                              ? 'text-amber-600'
                              : khach.phuTrach.taiKhoan === taiKhoan
                                ? 'text-blue-600'
                                : 'text-slate-500'
                          }`}
                        >
                          {!khach.phuTrach
                            ? 'Chờ nhận'
                            : khach.phuTrach.taiKhoan === taiKhoan
                              ? 'Bạn phụ trách'
                              : `${khach.phuTrach.hoTen} phụ trách`}
                        </span>
                        {' · '}
                        {khach.maChat}
                      </p>
                    </div>
                    {khach.chuaDoc > 0 && (
                      <span
                        aria-label={`${khach.chuaDoc} tin chưa đọc`}
                        className="shrink-0 w-2.5 h-2.5 rounded-full bg-blue-600"
                      />
                    )}
                  </div>
                );
              })
            )}
          </div>
        </aside>

        {/* Khu vực hội thoại chính */}
        <main className="flex-1 min-w-0 flex flex-col bg-white">
          {khachDangChon ? (
            <>
              <div className="px-5 py-3 border-b border-slate-100 flex justify-between items-center gap-3 bg-white">
                <div className="flex items-center gap-3 min-w-0">
                  <AnhDaiDien khach={khachDangChon} co="w-10 h-10" />
                  <div className="min-w-0">
                    <h2 className="font-bold text-sm text-slate-900 truncate">{khachDangChon.hoTen}</h2>
                    <p className="text-xs text-slate-500">
                      {laGuest(selectedKhach) ? `Mã: ${selectedKhach}` : `SĐT: ${selectedKhach}`}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {laCuaToi && laGuest(selectedKhach) && (
                    <button
                      onClick={doiCheDoAI}
                      className={`${NUT_TRON} w-auto px-3 text-xs font-bold`}
                    >
                      {batAI ? '🤖 AI: Bật' : '🧑‍💼 AI: Tắt'}
                    </button>
                  )}
                  {laCuaToi && !laGuest(selectedKhach) && (
                    <>
                      <button
                        onClick={() => setSdtTaoDon(selectedKhach)}
                        title="Tạo yêu cầu"
                        aria-label="Tạo yêu cầu"
                        className={NUT_TRON}
                      >
                        📝
                      </button>
                      <a
                        href={`tel:${selectedKhach}`}
                        title="Gọi điện"
                        aria-label="Gọi điện"
                        className={NUT_TRON}
                      >
                        📞
                      </a>
                    </>
                  )}
                  {laCuaToi && (
                    <button
                      onClick={tra}
                      title="Trả chat cho người khác"
                      aria-label="Trả chat"
                      className={NUT_TRON}
                    >
                      🔙
                    </button>
                  )}
                </div>
              </div>

              <div className="flex-1 overflow-y-auto px-5 py-3 bg-slate-50/40">
                <KhungTinNhan
                  danhSach={listTinNhan}
                  coDaXem={!laGuest(selectedKhach)}
                  anhKhach={<AnhDaiDien khach={khachDangChon} co="w-8 h-8" />}
                />
                <div ref={chatEndRef} />
              </div>

              {!phuTrach && (
                <div className="p-4 border-t border-slate-100 bg-white text-center">
                  <button
                    type="button"
                    onClick={nhan}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-7 py-2.5 rounded-full text-sm font-bold shadow-xs transition-colors"
                  >
                    ✋ Nhận chat để trả lời
                  </button>
                </div>
              )}

              {phuTrach && !laCuaToi && (
                <p className="p-3.5 border-t border-slate-100 bg-slate-50 text-center text-xs font-semibold text-slate-500">
                  👁️ {phuTrach.hoTen} đang phụ trách cuộc trò chuyện này.
                </p>
              )}

              {laCuaToi && (
                <form
                  onSubmit={handleGuiTraLoi}
                  className="px-4 py-3 border-t border-slate-100 bg-white flex items-center gap-2.5"
                >
                  <input
                    type="text"
                    placeholder="Nhập tin nhắn..."
                    aria-label="Nhập tin nhắn trả lời khách hàng"
                    autoComplete="off"
                    className="flex-1 px-4 py-2.5 bg-slate-100 rounded-full text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 border border-transparent focus:border-blue-400 transition-all"
                    value={banNhap[selectedKhach] || ''}
                    onChange={(e) => setBanNhap((cu) => ({ ...cu, [selectedKhach]: e.target.value }))}
                  />
                  {(banNhap[selectedKhach] || '').trim() ? (
                    <button
                      key="gui"
                      type="submit"
                      aria-label="Gửi"
                      className="w-10 h-10 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-base flex items-center justify-center transition-colors"
                    >
                      ➤
                    </button>
                  ) : (
                    <button
                      key="thich"
                      type="button"
                      onClick={() => guiTin('👍')}
                      aria-label="Gửi biểu tượng thích"
                      className="w-10 h-10 rounded-full text-xl hover:bg-slate-100 flex items-center justify-center transition-colors"
                    >
                      👍
                    </button>
                  )}
                </form>
              )}
            </>
          ) : (
            <div className="nv-nen-chat flex-1 flex flex-col items-center justify-center text-center p-6 bg-slate-50/40">
              <span aria-hidden="true" className="nv-bay text-6xl mb-3">💬</span>
              <h2 className="text-xl font-bold text-slate-800">Chọn một cuộc trò chuyện</h2>
              <p className="text-sm text-slate-500 mt-1.5">
                Chọn khách hàng ở danh sách bên trái để xem nội dung và hỗ trợ.
              </p>
            </div>
          )}
        </main>
      </div>

      {sdtTaoDon && (
        <TaoYeuCauTuChat
          sdt={sdtTaoDon}
          onClose={() => setSdtTaoDon(null)}
          onTaoXong={sauKhiTaoDon}
        />
      )}
    </div>
  );
}