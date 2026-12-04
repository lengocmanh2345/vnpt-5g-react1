import { API_URL } from '../utils/api';
import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { docYeuCau, theoDoiYeuCau, daKetThuc } from '../utils/yeuCau';

const MENU = [
  { to: '/admin/dashboard', icon: '📊', ten: 'Tổng quan' },
  { to: '/admin/quan-ly-yeu-cau', icon: '📝', ten: 'Quản lý Yêu cầu', demChuaPhanCong: true },
  { to: '/admin/quan-ly-goi-cuoc', icon: '📦', ten: 'Quản lý Gói cước' },
  { to: '/admin/quan-ly-khach-hang', icon: '👥', ten: 'Quản lý Khách hàng' },
  { to: '/admin/quan-ly-nhan-vien', icon: '🧑‍💼', ten: 'Quản lý Nhân viên' },
  { to: '/admin/quan-ly-tu-van', icon: '💬', ten: 'Câu hỏi Tư vấn' },
];

// Khung trang quản trị: máy tính có thanh bên cố định; điện thoại có thanh trên cùng + menu ngăn kéo
export default function AdminLayout({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [chuaPhanCong, setChuaPhanCong] = useState(0);
  const [adminName, setAdminName] = useState('Quản trị viên');
  const [moMenu, setMoMenu] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) { navigate('/admin/login'); return undefined; }

    // Tên người đang đăng nhập
    fetch(`${API_URL}/auth/me`, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => (res.ok ? res.json() : null))
      .then((u) => { if (u) setAdminName(u.name || 'Quản trị viên'); })
      .catch((e) => console.error(e));

    // Số đơn chưa phân công và chưa kết thúc (dữ liệu từ yeuCau.js, tự làm mới)
    const dongBo = () => setChuaPhanCong(docYeuCau().filter((y) => !y.phanCong && !daKetThuc(y.trangThai)).length);
    dongBo();
    return theoDoiYeuCau(dongBo);
  }, [navigate]);

  // Khóa cuộn nền khi menu điện thoại đang mở
  useEffect(() => {
    document.body.style.overflow = moMenu ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [moMenu]);

  const handleDangXuat = () => {
    if (window.confirm('Bạn có chắc chắn muốn đăng xuất không?')) { localStorage.clear(); navigate('/khach-hang/dang-nhap'); }
  };
  const trangHienTai = MENU.find((m) => m.to === location.pathname);

  const huyHieu = chuaPhanCong > 0 && (
    <span title={`${chuaPhanCong} đơn chưa phân công`} className="ml-auto relative flex min-w-5 h-5 items-center justify-center">
      <span className="absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75 animate-ping motion-reduce:animate-none"></span>
      <span className="relative flex min-w-5 h-5 px-1 items-center justify-center rounded-full bg-red-500 text-white text-xs font-bold">{chuaPhanCong}</span>
    </span>
  );

  const noiDungMenu = (
    <>
      <nav className="p-4 space-y-2 flex-1 overflow-y-auto">
        {MENU.map((m) => {
          const dangO = location.pathname === m.to;
          return (
            <button key={m.to} type="button" onClick={() => { setMoMenu(false); navigate(m.to); }} aria-current={dangO ? 'page' : undefined}
              className={`w-full text-left flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${dangO ? 'bg-blue-50 text-vnpt-blue font-bold shadow-sm' : 'text-gray-600 hover:bg-gray-50 hover:text-vnpt-blue'}`}>
              <span className="text-xl">{m.icon}</span> {m.ten}
              {m.demChuaPhanCong && huyHieu}
            </button>
          );
        })}
      </nav>
      <div className="p-4 border-t border-gray-100">
        <div className="flex items-center gap-3 px-4 py-3 mb-2 bg-gray-50 rounded-xl">
          <div className="w-10 h-10 rounded-full bg-vnpt-blue text-white flex items-center justify-center font-bold">{adminName.charAt(0).toUpperCase()}</div>
          <div className="overflow-hidden"><p className="font-bold text-gray-800 text-sm truncate">{adminName}</p><p className="text-xs text-gray-500">Quản trị viên</p></div>
        </div>
        <button onClick={handleDangXuat} className="w-full flex items-center justify-center gap-2 px-4 py-3 text-red-500 font-bold bg-red-50 rounded-xl hover:bg-red-100 transition-colors"><span>🚪</span> Đăng xuất</button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-gray-50 md:flex">
      {/* Máy tính: thanh bên cố định */}
      <aside className="w-64 bg-white shadow-xl hidden md:flex flex-col fixed h-full z-40">
        <div className="p-6 border-b border-gray-100 flex items-center justify-center">
          <span className="text-2xl font-extrabold text-gradient tracking-tighter cursor-default">VNPT Admin</span>
        </div>
        {noiDungMenu}
      </aside>

      {/* Điện thoại: thanh trên cùng */}
      <header className="md:hidden sticky top-0 z-40 bg-white border-b border-gray-100 shadow-sm flex items-center gap-3 px-4 h-14">
        <button type="button" onClick={() => setMoMenu(true)} aria-label="Mở menu" aria-expanded={moMenu}
          className="relative w-10 h-10 -ml-2 rounded-xl flex items-center justify-center text-gray-700 hover:bg-gray-100">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
          {chuaPhanCong > 0 && <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-red-500" />}
        </button>
        <span className="font-extrabold text-gradient tracking-tighter">VNPT Admin</span>
        {trangHienTai && <span className="ml-auto text-sm font-semibold text-gray-500 truncate">{trangHienTai.icon} {trangHienTai.ten}</span>}
      </header>

      {/* Điện thoại: menu ngăn kéo */}
      {moMenu && (
        <div className="md:hidden fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Menu quản trị">
          <div className="absolute inset-0 bg-black/40" onClick={() => setMoMenu(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 max-w-[85vw] bg-white shadow-2xl flex flex-col">
            <div className="h-14 px-4 border-b border-gray-100 flex items-center justify-between">
              <span className="text-xl font-extrabold text-gradient tracking-tighter">VNPT Admin</span>
              <button type="button" onClick={() => setMoMenu(false)} aria-label="Đóng menu" className="w-10 h-10 rounded-xl text-2xl text-gray-500 hover:bg-gray-100">×</button>
            </div>
            {noiDungMenu}
          </aside>
        </div>
      )}

      <main className="flex-1 md:ml-64 p-4 md:p-8 min-h-screen overflow-x-hidden">{children}</main>
    </div>
  );
}
