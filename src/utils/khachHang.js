// Gộp tài khoản đã đăng ký và các yêu cầu thành danh sách khách hàng (theo SĐT)
export const gopKhachHang = (taiKhoan, yeuCau) => {
  const ds = new Map();
  const them = (nguon) => {
    if (!ds.has(nguon.sdt)) {
      // Chỉ lấy các trường cần hiển thị, không mang theo mật khẩu
      const { sdt, hoTen, diaChi, cccd } = nguon;
      ds.set(sdt, { sdt, hoTen, diaChi, cccd, yeuCau: [] });
    }
    return ds.get(nguon.sdt);
  };
  taiKhoan.forEach(them);
  yeuCau.forEach((y) => them(y).yeuCau.push(y));

  return [...ds.values()].map((kh) => {
    const co = (...tt) => kh.yeuCau.some((y) => tt.includes(y.trangThai));
    let nhom = 'CHUA_CO_GOI';
    if (co('HOAN_TAT')) nhom = 'DANG_DUNG';
    else if (co('CHO_XU_LY', 'DA_LIEN_HE', 'CAN_BO_SUNG', 'DA_DUYET')) nhom = 'DANG_DANG_KY';
    return {
      ...kh,
      nhom,
      goiDangDung: [...new Set(kh.yeuCau.filter((y) => y.trangThai === 'HOAN_TAT').map((y) => y.tenGoi))],
    };
  });
};
