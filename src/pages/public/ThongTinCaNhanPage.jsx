import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import Header from '../../components/Header';
import Toast from '../../components/Toast';
import { layTaiKhoan, capNhatThongTin, doiMatKhau } from '../../utils/taiKhoan';

const MK_TRONG = { matKhauCu: '', matKhauMoi: '', nhapLai: '' };
const LOP_O = 'w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-vnpt-blue read-only:bg-gray-100 read-only:text-gray-500';

function O({ nhan, ...props }) {
  return (
    <label className="block">
      <span className="block text-sm font-bold text-gray-700 mb-1">{nhan}</span>
      <input className={LOP_O} {...props} />
    </label>
  );
}

export default function ThongTinCaNhanPage() {
  const sdt = localStorage.getItem('customerPhone');
  const [taiKhoan] = useState(() => layTaiKhoan(sdt));
  const [thongTin, setThongTin] = useState({ hoTen: taiKhoan?.hoTen || '', diaChi: taiKhoan?.diaChi || '' });
  const [matKhau, setMatKhau] = useState(MK_TRONG);
  const [toast, setToast] = useState(null);

  if (!sdt || !taiKhoan) return <Navigate to="/khach-hang/dang-nhap" replace />;

  const bao = (loi, thanhCong) =>
    setToast(loi ? { message: loi, type: 'error' } : { message: thanhCong, type: 'success' });

  const luuThongTin = (e) => {
    e.preventDefault();
    bao(capNhatThongTin(sdt, thongTin), 'Đã cập nhật thông tin!');
  };

  const luuMatKhau = (e) => {
    e.preventDefault();
    const loi = doiMatKhau(sdt, matKhau);
    if (!loi) setMatKhau(MK_TRONG);
    bao(loi, 'Đổi mật khẩu thành công!');
  };

  const oMatKhau = (ten, nhan, goiY) => (
    <O nhan={nhan} type="password" required autoComplete={goiY} value={matKhau[ten]}
      onChange={(e) => setMatKhau({ ...matKhau, [ten]: e.target.value })} />
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      <Header />
      <div className="container mx-auto px-6 py-10 max-w-2xl space-y-6">
        <Link to="/lich-su-don-hang" className="text-vnpt-blue font-bold hover:underline">&larr; Về tài khoản</Link>

        <form onSubmit={luuThongTin} className="bg-white p-6 md:p-8 rounded-3xl shadow-sm space-y-4">
          <h1 className="text-2xl font-bold text-gray-800">Thông tin cá nhân</h1>
          <O nhan="Số điện thoại (dùng để đăng nhập)" value={sdt} readOnly />
          <O nhan="Số CCCD" value={taiKhoan.cccd || ''} readOnly />
          <O nhan="Họ và tên" required value={thongTin.hoTen}
            onChange={(e) => setThongTin({ ...thongTin, hoTen: e.target.value })} />
          <O nhan="Địa chỉ lắp đặt" required value={thongTin.diaChi}
            onChange={(e) => setThongTin({ ...thongTin, diaChi: e.target.value })} />
          <p className="text-sm text-gray-500">Thay đổi không áp dụng cho các yêu cầu đã tạo trước đó.</p>
          <button type="submit" className="w-full py-3 bg-vnpt-blue text-white rounded-xl font-bold">Lưu thông tin</button>
        </form>

        <form onSubmit={luuMatKhau} className="bg-white p-6 md:p-8 rounded-3xl shadow-sm space-y-4">
          <h2 className="text-xl font-bold text-gray-800">Đổi mật khẩu</h2>
          {oMatKhau('matKhauCu', 'Mật khẩu hiện tại', 'current-password')}
          {oMatKhau('matKhauMoi', 'Mật khẩu mới (ít nhất 6 ký tự)', 'new-password')}
          {oMatKhau('nhapLai', 'Nhập lại mật khẩu mới', 'new-password')}
          <button type="submit" className="w-full py-3 bg-vnpt-blue text-white rounded-xl font-bold">Đổi mật khẩu</button>
        </form>
      </div>
    </div>
  );
}
