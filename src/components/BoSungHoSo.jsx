import { useState } from 'react';
import { guiBoSung } from '../utils/yeuCau';

// Khung để khách bổ sung thông tin khi nhân viên yêu cầu
export default function BoSungHoSo({ yc, sdt, onXong }) {
  const [noiDung, setNoiDung] = useState('');
  const [diaChi, setDiaChi] = useState(yc.diaChi || '');
  const [cccd, setCccd] = useState(yc.cccd || '');

  const gui = (e) => {
    e.preventDefault();
    onXong(guiBoSung(yc.id, sdt, { noiDung, diaChi, cccd }));
  };

  const lopO = 'w-full border rounded-xl p-3 bg-white outline-none focus:ring-2 focus:ring-vnpt-blue';

  return (
    <form onSubmit={gui} className="mt-4 bg-orange-50 border border-orange-200 rounded-xl p-4 space-y-3 text-sm">
      <div>
        <p className="font-bold text-orange-700">⚠️ VNPT cần bạn bổ sung thông tin</p>
        <p className="text-gray-800 mt-1">{yc.boSung?.lyDo}</p>
      </div>
      <label className="block">
        <span className="block text-gray-600 mb-1">Nội dung bổ sung</span>
        <textarea rows="2" required value={noiDung} onChange={(e) => setNoiDung(e.target.value)} className={lopO} />
      </label>
      <label className="block">
        <span className="block text-gray-600 mb-1">Địa chỉ lắp đặt</span>
        <input required value={diaChi} onChange={(e) => setDiaChi(e.target.value)} className={lopO} />
      </label>
      <label className="block">
        <span className="block text-gray-600 mb-1">Số CCCD</span>
        <input inputMode="numeric" value={cccd} onChange={(e) => setCccd(e.target.value)} className={lopO} />
      </label>
      <button type="submit" className="w-full py-3 bg-vnpt-blue text-white rounded-xl font-bold">Gửi bổ sung</button>
    </form>
  );
}
