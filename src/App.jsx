import { BrowserRouter, Routes, Route } from 'react-router-dom';
import RequireRole from './components/RequireRole';

// Import trang Khách hàng
import HomePage from './pages/public/HomePage';
import GoiCuocPage from './pages/public/GoiCuocPage'; // Trang Khách xem gói cước
import DangKyPage from './pages/public/DangKyPage';
import CustomerLoginPage from './pages/public/CustomerLoginPage'; 
import LichSuDonHangPage from './pages/public/LichSuDonHangPage'; 
import ThongTinCaNhanPage from './pages/public/ThongTinCaNhanPage';
import DichVuCuaToiPage from './pages/public/DichVuCuaToiPage';

// Import trang Admin
import DashboardPage from './pages/admin/DashboardPage';
import QuanLyYeuCauPage from './pages/admin/QuanLyYeuCauPage';
import QuanLyGoiCuocPage from './pages/admin/QuanLyGoiCuocPage'; // Trang Admin quản lý gói cước
import QuanLyKhachHangPage from './pages/admin/QuanLyKhachHangPage';
import QuanLyTuVanPage from './pages/admin/QuanLyTuVanPage';
import QuanLyNhanVienPage from './pages/admin/QuanLyNhanVienPage';

// Import trang Nhân viên
import TuVanNhanVienPage from './pages/staff/TuVanNhanVienPage';
import XuLyYeuCauPage from './pages/staff/XuLyYeuCauPage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* ================= KHÁCH HÀNG ================= */}
        <Route path="/" element={<HomePage />} />
        
        {/* Khách bấm "Gói Cước 5G" sẽ vào đây */}
        <Route path="/goi-cuoc" element={<GoiCuocPage />} /> 
        
        <Route path="/dang-ky" element={<DangKyPage />} />
        <Route path="/khach-hang/dang-ky" element={<DangKyPage />} /> 
        <Route path="/lich-su-don-hang" element={<LichSuDonHangPage />} />
        <Route path="/dich-vu-cua-toi" element={<DichVuCuaToiPage />} />
        <Route path="/thong-tin-ca-nhan" element={<ThongTinCaNhanPage />} />
        <Route path="/khach-hang/dang-nhap" element={<CustomerLoginPage />} />
        <Route path="/admin/login" element={<CustomerLoginPage />} />

        {/* ================= ADMIN ================= */}
        <Route element={<RequireRole vaiTro="admin" />}>
          <Route path="/admin/dashboard" element={<DashboardPage />} />
          <Route path="/admin/quan-ly-yeu-cau" element={<QuanLyYeuCauPage />} />
          
          {/* Admin bấm "Quản lý Gói cước" sẽ vào đây (có chữ /admin/) */}
          <Route path="/admin/quan-ly-goi-cuoc" element={<QuanLyGoiCuocPage />} /> 
          
          <Route path="/admin/quan-ly-khach-hang" element={<QuanLyKhachHangPage />} />
          <Route path="/admin/quan-ly-tu-van" element={<QuanLyTuVanPage />} />
          <Route path="/admin/quan-ly-nhan-vien" element={<QuanLyNhanVienPage />} />
        </Route>

        {/* ================= NHÂN VIÊN ================= */}
        <Route element={<RequireRole vaiTro="staff" />}>
          <Route path="/tu-van" element={<TuVanNhanVienPage />} />
          <Route path="/xu-ly-yeu-cau" element={<XuLyYeuCauPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;