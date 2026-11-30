// PHÂN QUYỀN DEMO: tài khoản và token nằm ở frontend nên không bảo mật.
// Khi có backend, server phải xác thực và kiểm tra quyền.

const TAI_KHOAN_ADMIN = { taiKhoan: 'admin', matKhau: '123456', hoTen: 'Quản trị viên' };

// Nhân viên mặc định, chỉ dùng khi trình duyệt chưa có danh sách
const NHAN_VIEN_MAC_DINH = [
  { taiKhoan: 'nv01', matKhau: '123456', hoTen: 'Nguyễn Thị Lan' },
  { taiKhoan: 'nv02', matKhau: '123456', hoTen: 'Trần Văn Minh' },
];

const KEY_NV = 'danhSachNhanVien';

export const TRANG_DANG_NHAP = '/khach-hang/dang-nhap';

const docNhanVien = () => {
  try {
    const ds = JSON.parse(localStorage.getItem(KEY_NV));
    if (Array.isArray(ds)) return ds;
  } catch {
    // dữ liệu hỏng thì dùng mặc định
  }
  return NHAN_VIEN_MAC_DINH.map((n) => ({ ...n }));
};

const ghiNhanVien = (ds) => localStorage.setItem(KEY_NV, JSON.stringify(ds));

// Danh sách nhân viên để hiển thị và phân công (không kèm mật khẩu)
export const layDanhSachNhanVien = () =>
  docNhanVien().map(({ taiKhoan, hoTen, biKhoa }) => ({ taiKhoan, hoTen, biKhoa: !!biKhoa }));

// Nhân viên đang đăng nhập; tài khoản bị khóa coi như đã đăng xuất
export const layNhanVien = () => {
  if (!localStorage.getItem('staffToken')) return undefined;
  const taiKhoan = localStorage.getItem('staffUsername');
  return layDanhSachNhanVien().find((n) => n.taiKhoan === taiKhoan && !n.biKhoa);
};

export const coQuyen = (vaiTro) => {
  if (vaiTro === 'admin') return !!localStorage.getItem('adminToken');
  if (vaiTro === 'staff') return !!layNhanVien();
  return false;
};

// Trả về đường dẫn cần chuyển đến, hoặc null nếu không phải tài khoản nội bộ đúng
export const dangNhapNoiBo = (tenDangNhap, matKhau) => {
  const ten = tenDangNhap.trim().toLowerCase();

  if (ten === TAI_KHOAN_ADMIN.taiKhoan) {
    if (matKhau !== TAI_KHOAN_ADMIN.matKhau) return null;
    localStorage.setItem('adminToken', 'fake-jwt-token-admin');
    localStorage.setItem('adminName', TAI_KHOAN_ADMIN.hoTen);
    return '/admin/dashboard';
  }

  const nv = docNhanVien().find((n) => n.taiKhoan === ten && n.matKhau === matKhau && !n.biKhoa);
  if (!nv) return null;
  localStorage.setItem('staffToken', 'fake-staff-token');
  localStorage.setItem('staffUsername', nv.taiKhoan);
  return '/tu-van';
};

export const dangXuatNhanVien = () => {
  localStorage.removeItem('staffToken');
  localStorage.removeItem('staffUsername');
};

// ----- Admin quản lý nhân viên. Trả về chuỗi lỗi, hoặc null nếu thành công -----
const kiemTraHoTen = (ds, hoTen, boQua) => {
  if (!hoTen) return 'Vui lòng nhập họ tên.';
  const trung = ds.some((n) => n.taiKhoan !== boQua && n.hoTen.toLowerCase() === hoTen.toLowerCase());
  return trung ? 'Họ tên này đã có, hãy thêm ký hiệu để phân biệt.' : null;
};

const kiemTraMatKhau = (matKhau) =>
  matKhau.length < 6 ? 'Mật khẩu phải có ít nhất 6 ký tự.' : null;

export const themNhanVien = ({ taiKhoan, hoTen, matKhau }) => {
  const ds = docNhanVien();
  const ten = taiKhoan.trim().toLowerCase();
  if (!/^[a-z][a-z0-9_]{2,19}$/.test(ten)) {
    return 'Tài khoản dài 3-20 ký tự, bắt đầu bằng chữ, chỉ gồm chữ không dấu, số và dấu _.';
  }
  if (ten === TAI_KHOAN_ADMIN.taiKhoan || ds.some((n) => n.taiKhoan === ten)) return 'Tài khoản đã tồn tại.';
  const loi = kiemTraHoTen(ds, hoTen.trim()) || kiemTraMatKhau(matKhau);
  if (loi) return loi;
  ghiNhanVien([...ds, { taiKhoan: ten, hoTen: hoTen.trim(), matKhau }]);
  return null;
};

// Mật khẩu để trống nghĩa là giữ mật khẩu cũ
export const suaNhanVien = (taiKhoan, { hoTen, matKhau }) => {
  const ds = docNhanVien();
  const nv = ds.find((n) => n.taiKhoan === taiKhoan);
  if (!nv) return 'Không tìm thấy nhân viên.';
  const loi = kiemTraHoTen(ds, hoTen.trim(), taiKhoan) || (matKhau ? kiemTraMatKhau(matKhau) : null);
  if (loi) return loi;
  nv.hoTen = hoTen.trim();
  if (matKhau) nv.matKhau = matKhau;
  ghiNhanVien(ds);
  return null;
};

export const datKhoaNhanVien = (taiKhoan, biKhoa) => {
  const ds = docNhanVien();
  const nv = ds.find((n) => n.taiKhoan === taiKhoan);
  if (!nv) return 'Không tìm thấy nhân viên.';
  nv.biKhoa = biKhoa;
  ghiNhanVien(ds);
  return null;
};
