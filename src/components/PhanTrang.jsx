import { useState } from 'react';

// Phân trang dùng chung cho các bảng quản trị.
// const { trangHienTai, tongTrang, dsTrang, setTrang } = usePhanTrang(danhSachDaLoc, 10);
// eslint-disable-next-line react-refresh/only-export-components
export function usePhanTrang(danhSach, soDong = 10) {
  const [trang, setTrang] = useState(1);
  const tongTrang = Math.max(1, Math.ceil(danhSach.length / soDong));
  // Khi lọc làm danh sách ngắn lại thì tự lùi về trang cuối còn dữ liệu
  const trangHienTai = Math.min(trang, tongTrang);
  const batDau = (trangHienTai - 1) * soDong;
  return {
    trangHienTai, tongTrang, setTrang, soDong,
    tongSo: danhSach.length,
    tu: danhSach.length ? batDau + 1 : 0,
    den: Math.min(batDau + soDong, danhSach.length),
    dsTrang: danhSach.slice(batDau, batDau + soDong),
  };
}

export default function PhanTrang({ trangHienTai, tongTrang, setTrang, tu, den, tongSo }) {
  if (tongSo === 0) return null;
  // Hiện tối đa 5 số trang quanh trang hiện tại
  const dau = Math.max(1, Math.min(trangHienTai - 2, tongTrang - 4));
  const cacTrang = Array.from({ length: Math.min(5, tongTrang) }, (_, i) => dau + i);
  const nut = 'min-w-9 h-9 px-2 rounded-lg border text-sm font-bold disabled:opacity-40';
  return (
    <nav aria-label="Phân trang" className="flex flex-wrap items-center justify-between gap-3 p-4 border-t border-gray-100 text-sm">
      <span className="text-gray-500">Hiển thị {tu}–{den} / {tongSo}</span>
      <div className="flex gap-1">
        <button type="button" className={`${nut} bg-white`} disabled={trangHienTai === 1} onClick={() => setTrang(trangHienTai - 1)} aria-label="Trang trước">‹</button>
        {cacTrang.map((t) => (
          <button key={t} type="button" onClick={() => setTrang(t)} aria-current={t === trangHienTai ? 'page' : undefined}
            className={`${nut} ${t === trangHienTai ? 'bg-vnpt-blue text-white border-vnpt-blue' : 'bg-white text-gray-700'}`}>{t}</button>
        ))}
        <button type="button" className={`${nut} bg-white`} disabled={trangHienTai === tongTrang} onClick={() => setTrang(trangHienTai + 1)} aria-label="Trang sau">›</button>
      </div>
    </nav>
  );
}
