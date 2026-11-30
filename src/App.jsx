import { BrowserRouter, Routes, Route } from 'react-router-dom';
import RequireRole from './components/RequireRole';
import { dongBoGoiCuoc } from './utils/goiCuoc';

// Import các trang
import HomePage from './pages/public/HomePage';
import GoiCuocPage from './pages/public/GoiCuocPage';
import DangKyPage from './pages/public/DangKyPage';
import CustomerLoginPage from './pages/public/CustomerLoginPage'; 
import LichSuDonHangPage from './pages/public/LichSuDonHangPage'; 
import ThongTinCaNhanPage from './pages/public/ThongTinCaNhanPage';

import DashboardPage from './pages/admin/DashboardPage';
import QuanLyYeuCauPage from './pages/admin/QuanLyYeuCauPage';
import QuanLyGoiCuocPage from './pages/admin/QuanLyGoiCuocPage';
import QuanLyKhachHangPage from './pages/admin/QuanLyKhachHangPage';
import QuanLyTuVanPage from './pages/admin/QuanLyTuVanPage';
import QuanLyNhanVienPage from './pages/admin/QuanLyNhanVienPage';
import TuVanNhanVienPage from './pages/staff/TuVanNhanVienPage';
import XuLyYeuCauPage from './pages/staff/XuLyYeuCauPage';
import DichVuCuaToiPage from './pages/public/DichVuCuaToiPage';

function App() {
  // Nhập các gói mới viết trong code vào danh sách đang dùng
  dongBoGoiCuoc();

  // Tự động tạo dữ liệu mẫu nếu chưa có
  if (!localStorage.getItem('isSeeded')) {
    const sampleYeuCau = [
      {
        id: 101, maYeuCau: "YC-8801", hoTen: "Trần Thị Bích", sdt: "0987654321", 
        cccd: "031199001234", diaChi: "Phường Ngọc Sơn, Kiến An, Hải Phòng",
        tenGoi: "5G Gia Đình", trangThai: "DA_DUYET", ngayTao: "20/11/2026",
        ghiChuNhanVien: "Khách hàng thân thiết, đã xác thực CCCD.",
        lichSu: [{ thoiGian: "20/11/2026 10:00", hanhDong: "TIẾP NHẬN", ghiChu: "Tạo yêu cầu", nhanVien: "Admin" }]
      }
    ];
    localStorage.setItem('danhSachYeuCau', JSON.stringify(sampleYeuCau));
    localStorage.setItem('isSeeded', 'true');
  }

  return (
    <BrowserRouter>
      <Routes>
        {/* KHÁCH HÀNG */}
        <Route path="/" element={<HomePage />} />
        <Route path="/goi-cuoc" element={<GoiCuocPage />} />
        <Route path="/dang-ky" element={<DangKyPage />} />
        <Route path="/lich-su-don-hang" element={<LichSuDonHangPage />} />
        <Route path="/dich-vu-cua-toi" element={<DichVuCuaToiPage />} />
        <Route path="/thong-tin-ca-nhan" element={<ThongTinCaNhanPage />} />
        
        {/* ĐĂNG NHẬP (Dùng chung cho Khách, Nhân viên và Admin) */}
        <Route path="/khach-hang/dang-nhap" element={<CustomerLoginPage />} />
        <Route path="/admin/login" element={<CustomerLoginPage />} />

        {/* ADMIN */}
        <Route element={<RequireRole vaiTro="admin" />}>
          <Route path="/admin/dashboard" element={<DashboardPage />} />
          <Route path="/admin/quan-ly-yeu-cau" element={<QuanLyYeuCauPage />} />
          <Route path="/admin/quan-ly-goi-cuoc" element={<QuanLyGoiCuocPage />} />
          <Route path="/admin/quan-ly-khach-hang" element={<QuanLyKhachHangPage />} />
          <Route path="/admin/quan-ly-tu-van" element={<QuanLyTuVanPage />} />
          <Route path="/admin/quan-ly-nhan-vien" element={<QuanLyNhanVienPage />} />
        </Route>

        {/* NHÂN VIÊN TƯ VẤN */}
        <Route element={<RequireRole vaiTro="staff" />}>
          <Route path="/tu-van" element={<TuVanNhanVienPage />} />
          <Route path="/xu-ly-yeu-cau" element={<XuLyYeuCauPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
