import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import Header from '../../components/Header';
import Toast from '../../components/Toast';
import { goiApi, layKhach, layUser, luuPhien, layToken } from '../../utils/api';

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

// Hồ sơ khách hàng: đọc và lưu qua API /me/profile, /me/password (bảng users + customers)
export default function ThongTinCaNhanPage() {
  const khach = layKhach();
  const [hoSo, setHoSo] = useState(null);
  const [thongTin, setThongTin] = useState({ hoTen: '', diaChi: '', cccd: '' });
  const [matKhau, setMatKhau] = useState(MK_TRONG);
  const [toast, setToast] = useState(null);
  const [dangLuu, setDangLuu] = useState(false);

  useEffect(() => {
    if (!khach) return;
    goiApi('/me/profile')
      .then((hs) => { setHoSo(hs); setThongTin({ hoTen: hs.hoTen, diaChi: hs.diaChi, cccd: hs.cccd }); })
      .catch((e) => setToast({ message: e.message, type: 'error' }));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!khach) return <Navigate to="/khach-hang/dang-nhap" replace />;

  const bao = (loi, thanhCong) =>
    setToast(loi ? { message: loi, type: 'error' } : { message: thanhCong, type: 'success' });

  const luuThongTin = async (e) => {
    e.preventDefault();
    if (thongTin.cccd && !/^\d{12}$/.test(thongTin.cccd.trim())) return bao('Số CCCD phải gồm đúng 12 chữ số.');
    setDangLuu(true);
    try {
      const kq = await goiApi('/me/profile', { method: 'PUT', body: thongTin });
      // Cập nhật tên hiển thị trên giao diện
      luuPhien(layToken(), { ...layUser(), name: thongTin.hoTen.trim() });
      setHoSo({ ...hoSo, ...thongTin, cccd: hoSo.cccd || thongTin.cccd.trim() });
      bao(null, kq.message);
    } catch (err) { bao(err.message); } finally { setDangLuu(false); }
  };

  const luuMatKhau = async (e) => {
    e.preventDefault();
    if (matKhau.matKhauMoi.length < 6) return bao('Mật khẩu mới phải có ít nhất 6 ký tự.');
    if (matKhau.matKhauMoi !== matKhau.nhapLai) return bao('Mật khẩu nhập lại không khớp.');
    setDangLuu(true);
    try {
      const kq = await goiApi('/me/password', { method: 'PUT', body: { matKhauCu: matKhau.matKhauCu, matKhauMoi: matKhau.matKhauMoi } });
      setMatKhau(MK_TRONG);
      bao(null, kq.message);
    } catch (err) { bao(err.message); } finally { setDangLuu(false); }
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

        {!hoSo ? (
          <p className="text-center text-gray-500 py-10">Đang tải hồ sơ...</p>
        ) : (
          <form onSubmit={luuThongTin} className="bg-white p-6 md:p-8 rounded-3xl shadow-sm space-y-4">
            <h1 className="text-2xl font-bold text-gray-800">Thông tin cá nhân</h1>
            <O nhan="Số điện thoại (dùng để đăng nhập)" value={hoSo.sdt || ''} readOnly />
            <O nhan={hoSo.cccd ? 'Số CCCD (đã khai, liên hệ VNPT nếu cần sửa)' : 'Số CCCD (12 chữ số)'}
              value={thongTin.cccd} readOnly={!!hoSo.cccd} inputMode="numeric" maxLength={12}
              onChange={(e) => setThongTin({ ...thongTin, cccd: e.target.value.replace(/\D/g, '') })} />
            <O nhan="Họ và tên" required value={thongTin.hoTen}
              onChange={(e) => setThongTin({ ...thongTin, hoTen: e.target.value })} />
            <O nhan="Địa chỉ lắp đặt" required value={thongTin.diaChi}
              onChange={(e) => setThongTin({ ...thongTin, diaChi: e.target.value })} />
            <p className="text-sm text-gray-500">Thay đổi không áp dụng cho các yêu cầu đã tạo trước đó.</p>
            <button type="submit" disabled={dangLuu} className="w-full py-3 bg-vnpt-blue text-white rounded-xl font-bold disabled:opacity-50">Lưu thông tin</button>
          </form>
        )}

        <form onSubmit={luuMatKhau} className="bg-white p-6 md:p-8 rounded-3xl shadow-sm space-y-4">
          <h2 className="text-xl font-bold text-gray-800">Đổi mật khẩu</h2>
          {oMatKhau('matKhauCu', 'Mật khẩu hiện tại', 'current-password')}
          {oMatKhau('matKhauMoi', 'Mật khẩu mới (ít nhất 6 ký tự)', 'new-password')}
          {oMatKhau('nhapLai', 'Nhập lại mật khẩu mới', 'new-password')}
          <button type="submit" disabled={dangLuu} className="w-full py-3 bg-vnpt-blue text-white rounded-xl font-bold disabled:opacity-50">Đổi mật khẩu</button>
        </form>
      </div>
    </div>
  );
}
