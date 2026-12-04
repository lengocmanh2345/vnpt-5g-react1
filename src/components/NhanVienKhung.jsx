import NutChuyenTrang from './NutChuyenTrang';
import { IconTaiNghe, IconDangXuat } from './BieuTuong';

// Thanh tiêu đề trắng dùng chung cho các trang của nhân viên
// chuyenDen: { to, nhan, icon, soMoi }
export function TieuDeNhanVien({ tieuDe, tenNhanVien, chuyenDen, onDangXuat }) {
  return (
    <header className="bg-white border-b border-slate-200 px-3 md:px-5 h-14 flex justify-between items-center gap-3 shrink-0">
      <div className="flex items-center gap-3 min-w-0">
        <span aria-hidden="true" className="w-9 h-9 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
          <IconTaiNghe />
        </span>
        <h1 className="font-bold text-[15px] text-slate-900 truncate">{tieuDe}</h1>
        <span aria-hidden="true" className="hidden md:block h-5 w-px bg-slate-200" />
        <p className="hidden md:block text-sm text-slate-500 truncate">Chào <strong className="text-slate-800">{tenNhanVien}</strong></p>
        <span className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Online
        </span>
      </div>

      <div className="flex items-center gap-2 text-sm shrink-0">
        <NutChuyenTrang to={chuyenDen.to} soMoi={chuyenDen.soMoi}>
          <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold transition-colors">
            {chuyenDen.icon}
            <span className="hidden sm:inline">{chuyenDen.nhan}</span>
            {chuyenDen.soMoi > 0 && (
              <span className="px-1.5 min-w-5 text-center py-0.5 text-[11px] font-bold rounded-md bg-white text-slate-900 leading-none">{chuyenDen.soMoi}</span>
            )}
          </span>
        </NutChuyenTrang>
        <button onClick={onDangXuat} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-slate-600 hover:bg-slate-100 font-medium transition-colors">
          <IconDangXuat /> <span className="hidden sm:inline">Đăng xuất</span>
        </button>
      </div>
    </header>
  );
}

// soLieu: [{ ten, so, mau }] với mau là lớp viền trái, ví dụ 'border-l-blue-600'
export function SoLieuNhanVien({ soLieu }) {
  return (
    <div className="grid grid-cols-4 gap-2 md:gap-3 px-3 md:px-4 py-2 md:py-3 bg-slate-50 border-b border-slate-200 shrink-0">
      {soLieu.map((o) => (
        <div key={o.ten} className={`rounded-lg bg-white border border-slate-200 border-l-4 ${o.mau} px-2 md:px-4 py-1.5 md:py-2`}>
          <p className="text-lg md:text-2xl font-bold text-slate-900 leading-tight">{o.so}</p>
          <p className="text-[10px] md:text-xs font-medium text-slate-500 leading-tight">{o.ten}</p>
        </div>
      ))}
    </div>
  );
}
