// Tính số liệu cho Dashboard từ danh sách yêu cầu và tin nhắn
const tinhTrungBinh = (ds) => {
  const sao = ds.map((y) => y.danhGia?.soSao).filter(Boolean);
  return { soLuot: sao.length, diem: sao.length ? sao.reduce((a, b) => a + b, 0) / sao.length : null };
};

export const tinhThongKe = (yeuCau, tinNhan, nhanVien) => {
  const demTrangThai = {};
  const demGoi = {};
  yeuCau.forEach((y) => {
    demTrangThai[y.trangThai] = (demTrangThai[y.trangThai] || 0) + 1;
    // Biểu đồ gói cước chỉ tính đăng ký mới và đổi sang gói đó
    if (!['NGUNG_DV', 'BAO_SU_CO'].includes(y.loaiYeuCau)) demGoi[y.tenGoi] = (demGoi[y.tenGoi] || 0) + 1;
  });

  const dangMo = (y) => !['HOAN_TAT', 'TU_CHOI', 'DA_HUY'].includes(y.trangThai);

  const demLoai = { DANG_KY: 0, DOI_GOI: 0, NGUNG_DV: 0, BAO_SU_CO: 0 };
  yeuCau.forEach((y) => {
    const loai = y.loaiYeuCau in demLoai ? y.loaiYeuCau : 'DANG_KY';
    demLoai[loai] += 1;
  });

  return {
    tong: yeuCau.length,
    demLoai,
    demTrangThai,
    goiCuoc: Object.entries(demGoi).sort((a, b) => b[1] - a[1]),
    chuaPhanCong: yeuCau.filter((y) => !y.phanCong && dangMo(y)).length,
    chatCho: new Set(
      tinNhan.filter((t) => t.loai === 'khach' && t.trangThai === 'MOI').map((t) => t.sdt)
    ).size,
    danhGia: tinhTrungBinh(yeuCau),
    nhanVien: nhanVien.map((nv) => {
      const don = yeuCau.filter((y) => y.phanCong?.taiKhoan === nv.taiKhoan);
      return {
        ...nv,
        dangXuLy: don.filter(dangMo).length,
        hoanTat: don.filter((y) => y.trangThai === 'HOAN_TAT').length,
        tuChoi: don.filter((y) => y.trangThai === 'TU_CHOI').length,
        danhGia: tinhTrungBinh(don),
      };
    }),
  };
};
