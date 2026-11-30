import { dinhDangLich } from '../utils/yeuCau';

// Hiển thị lịch hẹn, dùng chung cho khách, nhân viên và Admin
export default function TheLichHen({ lichHen, loai }) {
  if (!lichHen) return null;
  return (
    <div className="bg-blue-50 border border-blue-100 rounded-xl p-3 text-sm text-left">
      <p className="font-bold text-vnpt-blue">📅 {loai === 'BAO_SU_CO' ? 'Lịch kỹ thuật viên' : 'Lịch lắp đặt'}: {dinhDangLich(lichHen.thoiGian)}</p>
      {lichHen.ghiChu && <p className="text-gray-600 mt-1">{lichHen.ghiChu}</p>}
    </div>
  );
}
