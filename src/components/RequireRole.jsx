import { Navigate, Outlet } from 'react-router-dom';

export default function RequireRole({ vaiTro }) {
  const token = localStorage.getItem('token');
  const userStr = localStorage.getItem('user');
  
  if (!token || !userStr) {
    return <Navigate to="/khach-hang/dang-nhap" replace />;
  }

  try {
    const user = JSON.parse(userStr);
    if (user.role !== vaiTro) {
      return <Navigate to="/" replace />;
    }
    return <Outlet />;
  } catch {
    return <Navigate to="/khach-hang/dang-nhap" replace />;
  }
}