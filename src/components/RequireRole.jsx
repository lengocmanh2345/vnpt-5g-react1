import { useEffect, useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { coQuyen, TRANG_DANG_NHAP } from '../utils/auth';

export default function RequireRole({ vaiTro }) {
  const [, veLai] = useState(0);

  // Đăng xuất ở tab khác thì tab này cũng được kiểm tra lại
  useEffect(() => {
    const kiemTra = () => veLai((n) => n + 1);
    window.addEventListener('storage', kiemTra);
    return () => window.removeEventListener('storage', kiemTra);
  }, []);

  return coQuyen(vaiTro) ? <Outlet /> : <Navigate to={TRANG_DANG_NHAP} replace />;
}
