import { useState } from 'react';
import { henLichLapDat } from '../utils/yeuCau';
import { layNhanVien } from '../utils/auth';

// Giờ hiện tại theo định dạng của ô datetime-local
const bayGio = () => {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};

export default function HenLichLapDat({ yc, onXong }) {
  const suCo = yc.loaiYeuCau === 'BAO_SU_CO';
  const tenLich = suCo ? 'lịch kỹ thuật viên' : 'lịch lắp đặt';
  const [thoiGian, setThoiGian] = useState(yc.lichHen?.thoiGian || '');
  const [ghiChu, setGhiChu] = useState(yc.lichHen?.ghiChu || '');

  const luu = (e) => {
    e.preventDefault();
    const nhanVien = layNhanVien();
    const loi = nhanVien
      ? henLichLapDat(yc.id, thoiGian, ghiChu, nhanVien)
      : 'Phiên đăng nhập đã hết, hãy đăng nhập lại.';
    onXong(loi || 'Đã lưu lịch hẹn.');
  };

  return (
    <form onSubmit={luu} className="bg-white rounded-2xl p-5 shadow-sm space-y-3">
      <h2 className="font-bold text-gray-800">📅 {yc.lichHen ? 'Đổi' : 'Hẹn'} {tenLich}{suCo && ' (nếu cần)'}</h2>
      <label className="block text-sm">
        <span className="block text-gray-500 mb-1">Ngày giờ hẹn</span>
        <input type="datetime-local" required min={bayGio()} value={thoiGian}
          onChange={(e) => setThoiGian(e.target.value)} className="w-full border rounded-xl p-3" />
      </label>
      <label className="block text-sm">
        <span className="block text-gray-500 mb-1">Ghi chú cho khách (không bắt buộc)</span>
        <input value={ghiChu} onChange={(e) => setGhiChu(e.target.value)}
          placeholder="VD: Kỹ thuật viên sẽ gọi trước khi đến" className="w-full border rounded-xl p-3" />
      </label>
      <button type="submit" className="w-full py-3 bg-vnpt-blue text-white rounded-xl font-bold">Lưu lịch hẹn</button>
    </form>
  );
}
