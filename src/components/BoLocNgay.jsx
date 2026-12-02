import { homNay, luiNgay } from '../utils/locNgay';

const NUT = 'px-3 py-1.5 rounded-lg text-sm font-semibold border transition-colors';

// Bộ lọc theo ngày: chọn khoảng ngày hoặc bấm nhanh Hôm nay / 7 ngày / 30 ngày
export default function BoLocNgay({ tu, den, onChange, nhan = 'Ngày tạo:' }) {
  const nhanh = [
    { ten: 'Hôm nay', tu: homNay(), den: homNay() },
    { ten: '7 ngày', tu: luiNgay(6), den: homNay() },
    { ten: '30 ngày', tu: luiNgay(29), den: homNay() },
  ];
  const dangLoc = !!(tu || den);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-sm font-semibold text-gray-600">{nhan}</span>
      <input
        type="date"
        value={tu}
        max={den || undefined}
        onChange={(e) => onChange({ tu: e.target.value, den })}
        aria-label="Từ ngày"
        className="px-3 py-1.5 border rounded-lg bg-white text-sm outline-none focus:ring-2 focus:ring-vnpt-blue"
      />
      <span className="text-gray-400">→</span>
      <input
        type="date"
        value={den}
        min={tu || undefined}
        onChange={(e) => onChange({ tu, den: e.target.value })}
        aria-label="Đến ngày"
        className="px-3 py-1.5 border rounded-lg bg-white text-sm outline-none focus:ring-2 focus:ring-vnpt-blue"
      />
      {nhanh.map((n) => {
        const chon = tu === n.tu && den === n.den;
        return (
          <button key={n.ten} type="button" onClick={() => onChange({ tu: n.tu, den: n.den })}
            className={`${NUT} ${chon ? 'bg-vnpt-blue text-white border-vnpt-blue' : 'bg-white text-gray-700 hover:bg-gray-50'}`}>
            {n.ten}
          </button>
        );
      })}
      {dangLoc && (
        <button type="button" onClick={() => onChange({ tu: '', den: '' })} className={`${NUT} bg-white text-red-600 hover:bg-red-50`}>
          Xóa lọc ngày
        </button>
      )}
    </div>
  );
}
