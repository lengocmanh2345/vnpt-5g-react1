import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { docYeuCau, theoDoiYeuCau, daKetThuc } from '../utils/yeuCau';

// Đơn chưa kết thúc và chưa có người xử lý
const demChuaPhanCong = () => docYeuCau().filter((y) => !y.phanCong && !daKetThuc(y.trangThai)).length;

export default function AdminLayout({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [chuaPhanCong, setChuaPhanCong] = useState(demChuaPhanCong);
  useEffect(() => theoDoiYeuCau(() => setChuaPhanCong(demChuaPhanCong())), []);

  // Hàm xử lý đăng xuất
  const handleDangXuat = () => {
    if (window.confirm("Bạn có chắc chắn muốn đăng xuất không?")) {
      localStorage.removeItem('adminToken');
      localStorage.removeItem('adminName');
      navigate('/khach-hang/dang-nhap'); // Đẩy về trang đăng nhập chung
    }
  };

  // Hàm kiểm tra xem menu nào đang được chọn để highlight
  const isActive = (path) => location.pathname === path;

  // Lấy tên admin đang đăng nhập
  const adminName = localStorage.getItem('adminName') || 'Quản trị viên';

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar (Menu bên trái) */}
      <aside className="w-64 bg-white shadow-xl hidden md:flex flex-col fixed h-full z-40">
        
        {/* Logo (Đã bỏ thẻ Link, chỉ để hiển thị) */}
        <div className="p-6 border-b border-gray-100 flex items-center justify-center">
          <span className="text-2xl font-extrabold text-gradient tracking-tighter cursor-default">
            VNPT Admin
          </span>
        </div>

        {/* Danh sách Menu */}
        <nav className="p-4 space-y-2 flex-1 overflow-y-auto">
          <div 
            onClick={() => navigate('/admin/dashboard')}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium cursor-pointer transition-all ${
              isActive('/admin/dashboard') 
                ? 'bg-blue-50 text-vnpt-blue font-bold shadow-sm' 
                : 'text-gray-600 hover:bg-gray-50 hover:text-vnpt-blue'
            }`}
          >
            <span className="text-xl">📊</span> Tổng quan
          </div>

          <div 
            onClick={() => navigate('/admin/quan-ly-yeu-cau')}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium cursor-pointer transition-all ${
              isActive('/admin/quan-ly-yeu-cau') 
                ? 'bg-blue-50 text-vnpt-blue font-bold shadow-sm' 
                : 'text-gray-600 hover:bg-gray-50 hover:text-vnpt-blue'
            }`}
          >
            <span className="text-xl">📝</span> Quản lý Yêu cầu
            {chuaPhanCong > 0 && (
              <span title={`${chuaPhanCong} đơn chưa phân công`}
                className="ml-auto relative flex min-w-5 h-5 items-center justify-center">
                <span className="absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75 animate-ping motion-reduce:animate-none"></span>
                <span className="relative flex min-w-5 h-5 px-1 items-center justify-center rounded-full bg-red-500 text-white text-xs font-bold">{chuaPhanCong}</span>
              </span>
            )}
          </div>

          <div 
            onClick={() => navigate('/admin/quan-ly-goi-cuoc')}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium cursor-pointer transition-all ${
              isActive('/admin/quan-ly-goi-cuoc') 
                ? 'bg-blue-50 text-vnpt-blue font-bold shadow-sm' 
                : 'text-gray-600 hover:bg-gray-50 hover:text-vnpt-blue'
            }`}
          >
            <span className="text-xl">📦</span> Quản lý Gói cước
          </div>

          <div 
            onClick={() => navigate('/admin/quan-ly-khach-hang')}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium cursor-pointer transition-all ${
              isActive('/admin/quan-ly-khach-hang') 
                ? 'bg-blue-50 text-vnpt-blue font-bold shadow-sm' 
                : 'text-gray-600 hover:bg-gray-50 hover:text-vnpt-blue'
            }`}
          >
            <span className="text-xl">👥</span> Quản lý Khách hàng
          </div>

          <div 
            onClick={() => navigate('/admin/quan-ly-nhan-vien')}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium cursor-pointer transition-all ${
              isActive('/admin/quan-ly-nhan-vien') 
                ? 'bg-blue-50 text-vnpt-blue font-bold shadow-sm' 
                : 'text-gray-600 hover:bg-gray-50 hover:text-vnpt-blue'
            }`}
          >
            <span className="text-xl">🧑‍💼</span> Quản lý Nhân viên
          </div>

          <div 
            onClick={() => navigate('/admin/quan-ly-tu-van')}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium cursor-pointer transition-all ${
              isActive('/admin/quan-ly-tu-van') 
                ? 'bg-blue-50 text-vnpt-blue font-bold shadow-sm' 
                : 'text-gray-600 hover:bg-gray-50 hover:text-vnpt-blue'
            }`}
          >
            <span className="text-xl">💬</span> Câu hỏi Tư vấn
          </div>
        </nav>

        {/* Thông tin Admin & Nút đăng xuất */}
        <div className="p-4 border-t border-gray-100">
          <div className="flex items-center gap-3 px-4 py-3 mb-2 bg-gray-50 rounded-xl">
            <div className="w-10 h-10 rounded-full bg-vnpt-blue text-white flex items-center justify-center font-bold">
              {adminName.charAt(0).toUpperCase()}
            </div>
            <div className="overflow-hidden">
              <p className="font-bold text-gray-800 text-sm truncate">{adminName}</p>
              <p className="text-xs text-gray-500">Quản trị viên</p>
            </div>
          </div>
          
          <button 
            onClick={handleDangXuat} 
            className="w-full flex items-center justify-center gap-2 px-4 py-3 text-red-500 font-bold bg-red-50 rounded-xl hover:bg-red-100 transition-colors"
          >
            <span>🚪</span> Đăng xuất
          </button>
        </div>
      </aside>

      {/* Nội dung chính (Bên phải) */}
      <main className="flex-1 ml-0 md:ml-64 p-6 md:p-8 min-h-screen overflow-x-hidden">
        {children}
      </main>
    </div>
  );
}