import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import HoTroChat from './HoTroChat';
import ChuongThongBao from './ChuongThongBao';
import { docHoiThoai, theoDoiThayDoi } from '../utils/chatStorage';
import { layKhach } from '../utils/api';

export default function Header() {
  const location = useLocation();
  // Chỉ tài khoản khách hàng mới có menu khách (username của khách là số điện thoại)
  const customerPhone = layKhach()?.username;
  
  const isActive = (path) => location.pathname === path;

  const [moHoTro, setMoHoTro] = useState(false);
  const dongHoTro = useCallback(() => setMoHoTro(false), []);

  // Theo dõi tin nhắn để hiện số tin mới của nhân viên trên nút "Hỗ Trợ"
  const [tinNhan, setTinNhan] = useState([]);
  const soTinMoi = tinNhan.filter((t) => t.loai === 'admin' && !t.khachDaXem).length;

  useEffect(() => {
    if (!customerPhone) return;
    const dongBo = () => {
      const ds = docHoiThoai(customerPhone);
      setTinNhan((cu) => (JSON.stringify(cu) === JSON.stringify(ds) ? cu : ds));
    };
    dongBo();
    return theoDoiThayDoi(dongBo);
  }, [customerPhone]);

  const huyHieu = soTinMoi > 0 && !moHoTro && (
    <span className="absolute -top-2 -right-3 bg-red-500 text-white text-[10px] leading-none px-1.5 py-1 rounded-full">{soTinMoi}</span>
  );

  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-gray-100 shadow-sm">
      <div className="container mx-auto px-6 py-4 flex justify-between items-center">
        
        <Link to="/" className="text-3xl font-extrabold tracking-tighter text-gradient hover:opacity-80 transition-opacity">
          VNPT<span className="text-vnpt-orange">5G</span>
        </Link>
        
        <nav className="hidden md:flex items-center space-x-8 font-semibold text-gray-600">
          <Link to="/" className={`transition-colors relative group ${isActive('/') ? 'text-vnpt-blue' : 'hover:text-vnpt-blue'}`}>
            Trang Chủ
            <span className={`absolute -bottom-1 left-0 h-0.5 bg-vnpt-blue transition-all ${isActive('/') ? 'w-full' : 'w-0 group-hover:w-full'}`}></span>
          </Link>
          <Link to="/goi-cuoc" className={`transition-colors relative group ${isActive('/goi-cuoc') ? 'text-vnpt-blue' : 'hover:text-vnpt-blue'}`}>
            Gói Cước 5G
            <span className={`absolute -bottom-1 left-0 h-0.5 bg-vnpt-blue transition-all ${isActive('/goi-cuoc') ? 'w-full' : 'w-0 group-hover:w-full'}`}></span>
          </Link>
          {customerPhone && (
            <Link to="/dich-vu-cua-toi" className={`transition-colors relative group ${isActive('/dich-vu-cua-toi') ? 'text-vnpt-blue' : 'hover:text-vnpt-blue'}`}>
              Dịch Vụ Của Tôi
              <span className={`absolute -bottom-1 left-0 h-0.5 bg-vnpt-blue transition-all ${isActive('/dich-vu-cua-toi') ? 'w-full' : 'w-0 group-hover:w-full'}`}></span>
            </Link>
          )}
          {customerPhone && (
            <button type="button" onClick={() => setMoHoTro(true)} className={`font-semibold transition-colors relative group ${moHoTro ? 'text-vnpt-blue' : 'hover:text-vnpt-blue'}`}>
              Hỗ Trợ
              {huyHieu}
              <span className={`absolute -bottom-1 left-0 h-0.5 bg-vnpt-blue transition-all ${moHoTro ? 'w-full' : 'w-0 group-hover:w-full'}`}></span>
            </button>
          )}
        </nav>
        
        <div className="flex items-center gap-4">
          {customerPhone && (
            <button type="button" onClick={() => setMoHoTro(true)} className="md:hidden relative font-bold text-vnpt-blue">
              Hỗ Trợ
              {huyHieu}
            </button>
          )}
          {customerPhone && <ChuongThongBao key={customerPhone} />}
          {customerPhone ? (
            <Link to="/lich-su-don-hang" className="flex items-center gap-2 p-1 md:pr-4 rounded-full border border-blue-200 bg-white text-vnpt-blue font-bold hover:border-vnpt-orange hover:text-vnpt-orange hover:shadow-sm transition-all">
              <div className="w-9 h-9 rounded-full bg-blue-50 flex items-center justify-center text-lg">
                👤
              </div>
              <span className="hidden md:block">Tài khoản</span>
            </Link>
          ) : (
            <Link 
              to="/khach-hang/dang-nhap" 
              className="relative inline-flex items-center justify-center px-6 py-2.5 text-sm font-bold text-white transition-all duration-300 bg-gradient-to-r from-vnpt-blue to-vnpt-cyan rounded-full hover:shadow-glow-blue hover:-translate-y-0.5 active:scale-95"
            >
              Đăng Nhập
            </Link>
          )}
        </div>

      </div>
      {customerPhone && moHoTro && <HoTroChat onClose={dongHoTro} />}
    </header>
  );
}