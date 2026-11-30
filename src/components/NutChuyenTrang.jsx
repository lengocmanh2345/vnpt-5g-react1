import { Link } from 'react-router-dom';

// Nút chuyển giữa trang Chat và Yêu cầu: có việc mới thì nảy và hiện chấm đỏ
export default function NutChuyenTrang({ to, soMoi, children }) {
  return (
    <Link
      to={to}
      aria-label={soMoi > 0 ? `${children}, có ${soMoi} mục mới` : undefined}
      className={`relative bg-white/20 px-3 py-1.5 rounded-lg font-bold ${soMoi > 0 ? 'animate-bounce motion-reduce:animate-none' : ''}`}
    >
      {children}
      {soMoi > 0 && (
        <span className="absolute -top-1 -right-1 flex h-3 w-3">
          <span className="absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75 animate-ping motion-reduce:animate-none"></span>
          <span className="relative inline-flex h-3 w-3 rounded-full bg-red-500 border border-white"></span>
        </span>
      )}
    </Link>
  );
}
