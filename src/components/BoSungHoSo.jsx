import { useState } from 'react';
import { guiBoSung } from '../utils/yeuCau';

// Khung để khách bổ sung thông tin khi nhân viên yêu cầu (gọi API /requests/:id/supplement)
export default function BoSungHoSo({ yc, onXong }) {
  const [noiDung, setNoiDung] = useState('');
  const [diaChi, setDiaChi] = useState(yc.diaChi || '');
  const [cccd, setCccd] = useState(yc.cccd || '');
  const [loading, setLoading] = useState(false);
  const [loi, setLoi] = useState('');

  const gui = async (e) => {
    e.preventDefault();
    if (cccd && !/^\d{12}$/.test(cccd)) { setLoi('Số CCCD phải gồm đúng 12 chữ số.'); return; }
    setLoading(true);
    setLoi('');
    const loiMayChu = await guiBoSung(yc.id, noiDung.trim(), { diaChi: diaChi.trim(), cccd });
    setLoading(false);
    if (loiMayChu) setLoi(loiMayChu);
    if (onXong) onXong(loiMayChu);
  };

  const lopO = 'w-full border rounded-xl p-3 bg-white outline-none focus:ring-2 focus:ring-vnpt-blue';

  return (
    <form onSubmit={gui} className="mt-4 bg-orange-50 border border-orange-200 rounded-xl p-4 space-y-3 text-sm">
      <div>
        <p className="font-bold text-orange-700">⚠️ VNPT cần bạn bổ sung thông tin</p>
        <p className="text-gray-800 mt-1">{yc.boSung?.lyDo || 'Vui lòng cung cấp thêm thông tin để hoàn tất hồ sơ.'}</p>
      </div>

      {loi && <p className="text-red-500 text-sm font-bold">{loi}</p>}

      <label className="block">
        <span className="block text-gray-600 mb-1">Nội dung bổ sung</span>
        <textarea rows="2" required maxLength={2000} value={noiDung} onChange={(e) => setNoiDung(e.target.value)} className={lopO} />
      </label>
      <label className="block">
        <span className="block text-gray-600 mb-1">Địa chỉ lắp đặt</span>
        <input required maxLength={255} value={diaChi} onChange={(e) => setDiaChi(e.target.value)} className={lopO} />
      </label>
      <label className="block">
        <span className="block text-gray-600 mb-1">Số CCCD (12 số)</span>
        <input inputMode="numeric" maxLength={12} value={cccd} onChange={(e) => setCccd(e.target.value.replace(/\D/g, ''))} className={lopO} />
      </label>

      <button type="submit" disabled={loading} className="w-full py-3 bg-vnpt-blue text-white rounded-xl font-bold disabled:opacity-50">
        {loading ? 'Đang gửi...' : 'Gửi bổ sung'}
      </button>
    </form>
  );
}
