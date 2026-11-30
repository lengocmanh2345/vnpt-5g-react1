// Tài khoản khách hàng (demo: lưu trong trình duyệt)
const docDanhSach = () => {
  try {
    return JSON.parse(localStorage.getItem('customers')) || [];
  } catch {
    return [];
  }
};

export const layTaiKhoan = (sdt) => docDanhSach().find((c) => c.sdt === sdt);

// Sửa tài khoản. Trả về chuỗi lỗi, hoặc null nếu thành công
const suaTaiKhoan = (sdt, sua) => {
  const ds = docDanhSach();
  const tk = ds.find((c) => c.sdt === sdt);
  if (!tk || localStorage.getItem('customerPhone') !== sdt) {
    return 'Phiên đăng nhập đã thay đổi, hãy đăng nhập lại.';
  }
  const loi = sua(tk);
  if (loi) return loi;
  localStorage.setItem('customers', JSON.stringify(ds));
  // Thông tin phiên đăng nhập không cần giữ mật khẩu
  const { password, ...thongTin } = tk;
  localStorage.setItem('customerInfo', JSON.stringify(thongTin));
  return null;
};

export const capNhatThongTin = (sdt, { hoTen, diaChi }) =>
  suaTaiKhoan(sdt, (tk) => {
    if (!hoTen.trim() || !diaChi.trim()) return 'Vui lòng nhập đầy đủ họ tên và địa chỉ.';
    tk.hoTen = hoTen.trim();
    tk.diaChi = diaChi.trim();
    return null;
  });

export const doiMatKhau = (sdt, { matKhauCu, matKhauMoi, nhapLai }) =>
  suaTaiKhoan(sdt, (tk) => {
    if (tk.password !== matKhauCu) return 'Mật khẩu hiện tại không đúng.';
    if (matKhauMoi.length < 6) return 'Mật khẩu mới phải có ít nhất 6 ký tự.';
    if (matKhauMoi === matKhauCu) return 'Mật khẩu mới phải khác mật khẩu hiện tại.';
    if (matKhauMoi !== nhapLai) return 'Mật khẩu nhập lại không khớp.';
    tk.password = matKhauMoi;
    return null;
  });
