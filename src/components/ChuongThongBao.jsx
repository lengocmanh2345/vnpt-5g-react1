import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { layThongBao, danhDauThongBaoDaDoc } from '../utils/thongBao';
import { theoDoiYeuCau } from '../utils/yeuCau';

export default function ChuongThongBao({ sdt }) {
  const [danhSach, setDanhSach] = useState(() => layThongBao(sdt));
  const [mo, setMo] = useState(false);
  const khungRef = useRef(null);
  const navigate = useNavigate();
  const soMoi = danhSach.filter((t) => !t.daDoc).length;

  // Tự cập nhật khi nhân viên xử lý đơn
  useEffect(() => {
    const taiLai = () => setDanhSach(layThongBao(sdt));
    taiLai();
    return theoDoiYeuCau(taiLai);
  }, [sdt]);

  // Bấm ra ngoài thì đóng
  useEffect(() => {
    if (!mo) return;
    const bamNgoai = (e) => {
      if (!khungRef.current?.contains(e.target)) setMo(false);
    };
    document.addEventListener('mousedown', bamNgoai);
    return () => document.removeEventListener('mousedown', bamNgoai);
  }, [mo]);

  const daDoc = (dsMa) => {
    danhDauThongBaoDaDoc(sdt, dsMa);
    setDanhSach(layThongBao(sdt));
  };

  const xem = (tin) => {
    daDoc([tin.ma]);
    setMo(false);
    navigate('/lich-su-don-hang');
  };

  return (
    <div ref={khungRef}>
      <button type="button" onClick={() => setMo(!mo)} aria-label={`Thông báo, ${soMoi} chưa đọc`}
        className="relative w-10 h-10 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center text-lg">
        <span className={soMoi > 0 ? 'animate-bounce' : ''}>🔔</span>
        {soMoi > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] leading-none px-1.5 py-1 rounded-full font-bold">
            {soMoi > 9 ? '9+' : soMoi}
          </span>
        )}
      </button>

      {mo && (
        <div className="fixed right-4 top-[76px] w-80 max-w-[calc(100vw-2rem)] bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden text-left">
          <div className="p-3 border-b flex justify-between items-center">
            <h3 className="font-bold text-gray-800">Thông báo</h3>
            {soMoi > 0 && (
              <button type="button" onClick={() => daDoc(danhSach.map((t) => t.ma))} className="text-xs font-bold text-vnpt-blue hover:underline">
                Đọc tất cả
              </button>
            )}
          </div>
          <div className="max-h-96 overflow-y-auto">
            {danhSach.length === 0 && <p className="p-6 text-center text-sm text-gray-400">Chưa có thông báo nào.</p>}
            {danhSach.map((t) => (
              <button type="button" key={t.ma} onClick={() => xem(t)}
                className={`w-full text-left p-3 border-b flex gap-3 hover:bg-gray-50 ${t.daDoc ? '' : 'bg-blue-50'}`}>
                <span className="text-xl">{t.icon}</span>
                <span className="flex-1 min-w-0">
                  <span className="block text-sm font-bold text-gray-800">{t.tieuDe}</span>
                  <span className="block text-xs text-vnpt-blue font-semibold">{t.maYeuCau}</span>
                  {t.ghiChu && <span className="block text-xs text-gray-600 font-normal truncate">{t.ghiChu}</span>}
                  <span className="block text-[10px] text-gray-400 font-normal">{t.thoiGian}</span>
                </span>
                {!t.daDoc && <span className="w-2 h-2 mt-2 rounded-full bg-red-500 shrink-0" />}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
