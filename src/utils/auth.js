import { API_URL } from './api';

const layToken = () => localStorage.getItem('token');
export const TRANG_DANG_NHAP = '/khach-hang/dang-nhap';

export const dangNhapNoiBo = async (tenDangNhap, matKhau) => {
  try {
    const res = await fetch(`${API_URL}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: tenDangNhap.trim(), password: matKhau }),
    });
    const data = await res.json();
    if (!res.ok) return null;
    if (data.user.role !== 'admin' && data.user.role !== 'staff') return null;
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    return data.user.role === 'admin' ? '/admin/dashboard' : '/tu-van';
  } catch { return null; }
};

export const layNhanVien = () => {
  const raw = localStorage.getItem('user');
  if (!raw || !layToken()) return undefined;
  try {
    const u = JSON.parse(raw);
    return u.role === 'staff' && !u.biKhoa ? { taiKhoan: u.username, hoTen: u.name, biKhoa: false } : undefined;
  } catch { return undefined; }
};

export const coQuyen = (vaiTro) => {
  const raw = localStorage.getItem('user');
  if (!raw || !layToken()) return false;
  try {
    const u = JSON.parse(raw);
    if (vaiTro === 'admin') return u.role === 'admin';
    if (vaiTro === 'staff') return u.role === 'staff' && !u.biKhoa;
    return false;
  } catch { return false; }
};

export const dangXuatNhanVien = () => { localStorage.removeItem('token'); localStorage.removeItem('user'); };

export const layDanhSachNhanVien = async () => {
  const token = layToken();
  if (!token) return [];
  const res = await fetch(`${API_URL}/users?role=staff`, { headers: { Authorization: `Bearer ${token}` } });
  if (!res.ok) throw new Error('Không thể tải danh sách nhân viên');
  return await res.json();
};

export const themNhanVien = async ({ taiKhoan, hoTen, matKhau }) => {
  try {
    const token = layToken();
    const res = await fetch(`${API_URL}/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ username: taiKhoan, fullName: hoTen, password: matKhau, role: 'staff' }),
    });
    const data = await res.json();
    return res.ok ? null : data.message;
  } catch (e) { return e.message; }
};

export const suaNhanVien = async (taiKhoan, { hoTen, matKhau }) => {
  try {
    const token = layToken();
    const res = await fetch(`${API_URL}/users/${taiKhoan}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ fullName: hoTen, password: matKhau }),
    });
    const data = await res.json();
    return res.ok ? null : data.message;
  } catch (e) { return e.message; }
};

export const datKhoaNhanVien = async (taiKhoan, biKhoa) => {
  try {
    const token = layToken();
    const res = await fetch(`${API_URL}/users/${taiKhoan}/lock`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ biKhoa }),
    });
    const data = await res.json();
    return res.ok ? null : data.message;
  } catch (e) { return e.message; }
};
