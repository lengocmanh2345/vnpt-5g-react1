// Trạng thái yêu cầu dùng chung cho mọi trang
const TRANG_THAI = {
  CHO_XU_LY: { text: 'Chờ xử lý', color: 'bg-yellow-100 text-yellow-800' },
  DA_LIEN_HE: { text: 'Đã liên hệ', color: 'bg-blue-100 text-blue-800' },
  CAN_BO_SUNG: { text: 'Cần bổ sung', color: 'bg-orange-100 text-orange-800' },
  DA_DUYET: { text: 'Đã duyệt', color: 'bg-green-100 text-green-800' },
  HOAN_TAT: { text: 'Hoàn tất', color: 'bg-purple-100 text-purple-800' },
  TU_CHOI: { text: 'Từ chối', color: 'bg-red-100 text-red-800' },
  DA_HUY: { text: 'Đã hủy', color: 'bg-gray-200 text-gray-700' },
};

export const DANH_SACH_TRANG_THAI = Object.entries(TRANG_THAI).map(([ma, v]) => ({ ma, ...v }));

// ----- Loại yêu cầu. Dữ liệu cũ không có loại thì coi là đăng ký mới -----
export const LOAI_YEU_CAU = {
  DANG_KY: { ten: 'Đăng ký mới', icon: '📝', color: 'bg-blue-50 text-blue-700' },
  DOI_GOI: { ten: 'Đổi gói cước', icon: '🔄', color: 'bg-cyan-50 text-cyan-700' },
  NGUNG_DV: { ten: 'Ngừng dịch vụ', icon: '⛔', color: 'bg-gray-100 text-gray-700' },
  BAO_SU_CO: { ten: 'Báo sự cố', icon: '🛠️', color: 'bg-rose-50 text-rose-700' },
};

export const layLoai = (yc) => (LOAI_YEU_CAU[yc?.loaiYeuCau] ? yc.loaiYeuCau : 'DANG_KY');
export const laDangKy = (yc) => layLoai(yc) === 'DANG_KY';
// Chỉ đăng ký mới và báo sự cố cần hẹn kỹ thuật viên
export const coHenLich = (yc) => ['DANG_KY', 'BAO_SU_CO'].includes(layLoai(yc));

// Báo sự cố dùng tên trạng thái riêng cho dễ hiểu
const TEN_RIENG = { BAO_SU_CO: { DA_DUYET: 'Đang khắc phục', HOAN_TAT: 'Đã khắc phục' } };

export const getTrangThaiInfo = (ma, loai) => {
  const info = TRANG_THAI[ma] || { text: ma, color: 'bg-gray-100 text-gray-800' };
  const rieng = TEN_RIENG[loai]?.[ma];
  return rieng ? { ...info, text: rieng } : info;
};

// Tên hiển thị trong nhật ký (dữ liệu cũ không phải mã trạng thái thì giữ nguyên)
export const tenHanhDong = (ma, loai) => TEN_RIENG[loai]?.[ma] || TRANG_THAI[ma]?.text || ma;

export const daKetThuc = (ma) => ['HOAN_TAT', 'TU_CHOI', 'DA_HUY'].includes(ma);

export const taoMaYeuCau = (danhSach) => {
  const daCo = new Set(danhSach.map((y) => y.maYeuCau));
  let ma;
  do {
    ma = `YC-${Math.floor(100000 + Math.random() * 900000)}`;
  } while (daCo.has(ma));
  return ma;
};

// ----- Đọc, phân công và xử lý yêu cầu -----
const KEY_YC = 'danhSachYeuCau';

export const docYeuCau = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY_YC)) || [];
  } catch {
    return [];
  }
};

// Cập nhật khi tab khác thay đổi dữ liệu
export const theoDoiYeuCau = (callback) => {
  window.addEventListener('storage', callback);
  const duPhong = setInterval(callback, 2000);
  return () => {
    window.removeEventListener('storage', callback);
    clearInterval(duPhong);
  };
};

// Luôn đọc dữ liệu mới nhất trước khi sửa. Trả về chuỗi lỗi, hoặc null nếu thành công
const suaYeuCau = (id, sua) => {
  const ds = docYeuCau();
  const yc = ds.find((y) => y.id === id);
  if (!yc) return 'Không tìm thấy yêu cầu.';
  const loi = sua(yc);
  if (loi) return loi;
  localStorage.setItem(KEY_YC, JSON.stringify(ds));
  return null;
};

const ghiNhatKy = (yc, hanhDong, ghiChu, nguoiThucHien) => {
  yc.lichSu = [
    ...(yc.lichSu || []),
    { thoiGian: new Date().toLocaleString('vi-VN'), thoiDiem: Date.now(), hanhDong, ghiChu, nhanVien: nguoiThucHien },
  ];
};

// Admin giao hoặc đổi người xử lý
export const phanCongYeuCau = (id, nhanVien, nguoiGiao) =>
  suaYeuCau(id, (yc) => {
    if (daKetThuc(yc.trangThai)) return 'Yêu cầu đã kết thúc.';
    yc.phanCong = { taiKhoan: nhanVien.taiKhoan, hoTen: nhanVien.hoTen };
    ghiNhatKy(yc, 'PHÂN CÔNG', `Giao cho ${nhanVien.hoTen}`, nguoiGiao);
    return null;
  });

// Nhân viên tự nhận đơn chưa có người xử lý
export const nhanYeuCau = (id, nhanVien) =>
  suaYeuCau(id, (yc) => {
    if (daKetThuc(yc.trangThai)) return 'Yêu cầu đã kết thúc.';
    if (yc.phanCong) return `Đơn đã được giao cho ${yc.phanCong.hoTen}.`;
    yc.phanCong = { taiKhoan: nhanVien.taiKhoan, hoTen: nhanVien.hoTen };
    ghiNhatKy(yc, 'NHẬN ĐƠN', 'Nhân viên nhận xử lý', nhanVien.hoTen);
    return null;
  });

const BUOC_HOP_LE = {
  CHO_XU_LY: ['DA_LIEN_HE', 'CAN_BO_SUNG', 'TU_CHOI'],
  DA_LIEN_HE: ['DA_DUYET', 'CAN_BO_SUNG', 'TU_CHOI'],
  CAN_BO_SUNG: ['TU_CHOI'], // chờ khách gửi bổ sung
  DA_DUYET: ['HOAN_TAT'],
};

export const chuyenTrangThai = (id, trangThaiMoi, phanHoi, nhanVien) =>
  suaYeuCau(id, (yc) => {
    if (yc.phanCong?.taiKhoan !== nhanVien.taiKhoan) return 'Đơn này không được giao cho bạn.';
    if (!BUOC_HOP_LE[yc.trangThai]?.includes(trangThaiMoi)) return 'Trạng thái đơn đã thay đổi, hãy kiểm tra lại.';
    if (trangThaiMoi === 'TU_CHOI' && !phanHoi.trim()) return 'Vui lòng nhập lý do từ chối.';
    if (trangThaiMoi === 'HOAN_TAT' && laDangKy(yc) && !yc.lichHen) return 'Hãy hẹn lịch lắp đặt trước khi hoàn tất.';
    if (trangThaiMoi === 'CAN_BO_SUNG') {
      if (!phanHoi.trim()) return 'Vui lòng ghi rõ thông tin cần khách bổ sung.';
      // Nhớ trạng thái cũ để quay lại sau khi khách bổ sung
      yc.boSung = { lyDo: phanHoi.trim(), trangThaiTruoc: yc.trangThai };
    } else if (yc.boSung) {
      yc.boSung.daBoSung = false; // nhân viên đã xử lý phần bổ sung
    }
    yc.trangThai = trangThaiMoi;
    if (trangThaiMoi === 'HOAN_TAT') yc.hoanTatLuc = Date.now();
    // Không nhập gì thì xóa phản hồi cũ, tránh khách thấy nội dung đã lỗi thời
    yc.ghiChuNhanVien = phanHoi.trim();
    ghiNhatKy(yc, trangThaiMoi, phanHoi.trim(), nhanVien.hoTen);
    return null;
  });

// Khách gửi thông tin bổ sung, đơn quay lại bước trước đó
export const guiBoSung = (id, sdt, { noiDung, diaChi, cccd }) =>
  suaYeuCau(id, (yc) => {
    if (yc.sdt !== sdt) return 'Bạn không có quyền sửa đơn này.';
    if (yc.trangThai !== 'CAN_BO_SUNG') return 'Đơn không còn ở trạng thái cần bổ sung.';
    const traLoi = noiDung.trim();
    const diaChiMoi = diaChi.trim();
    const cccdMoi = cccd.trim();
    if (!traLoi) return 'Vui lòng nhập nội dung bổ sung.';
    if (!diaChiMoi) return 'Vui lòng nhập địa chỉ lắp đặt.';
    const doiDiaChi = diaChiMoi !== (yc.diaChi || '');
    const doiCccd = cccdMoi !== '' && cccdMoi !== (yc.cccd || '');
    if (doiCccd && !/^\d{12}$/.test(cccdMoi)) return 'Số CCCD phải gồm đúng 12 chữ số.';

    const ghiChu = [traLoi, doiDiaChi && `Địa chỉ mới: ${diaChiMoi}`, doiCccd && 'Đã cập nhật CCCD']
      .filter(Boolean).join(' - ');
    yc.diaChi = diaChiMoi;
    if (doiCccd) yc.cccd = cccdMoi;
    yc.trangThai = yc.boSung?.trangThaiTruoc || 'CHO_XU_LY';
    yc.boSung = { ...yc.boSung, traLoi: ghiChu, daBoSung: true };
    yc.ghiChuNhanVien = '';
    ghiNhatKy(yc, 'KHÁCH BỔ SUNG', ghiChu, yc.hoTen);
    return null;
  });

// Khách chỉ được hủy đơn của mình khi đơn chờ xử lý hoặc đang cần bổ sung
export const huyYeuCau = (id, sdt) =>
  suaYeuCau(id, (yc) => {
    if (yc.sdt !== sdt) return 'Bạn không có quyền hủy đơn này.';
    if (!['CHO_XU_LY', 'CAN_BO_SUNG'].includes(yc.trangThai)) return 'Đơn đã được xử lý nên không thể hủy.';
    yc.trangThai = 'DA_HUY';
    yc.ghiChuNhanVien = '';
    ghiNhatKy(yc, 'DA_HUY', 'Khách hàng hủy yêu cầu', yc.hoTen);
    return null;
  });

// Nhân viên lập đơn cho khách đã đăng nhập sau khi tư vấn qua chat
export const taoYeuCauTuChat = (khach, goi, nhanVien) => {
  if (!khach?.sdt) return { loi: 'Không tìm thấy tài khoản khách hàng.' };
  if (!goi) return { loi: 'Vui lòng chọn gói cước.' };

  const ds = docYeuCau();
  const trung = ds.find((y) => laDangKy(y) && y.sdt === khach.sdt && y.tenGoi === goi.tenGoi && !daKetThuc(y.trangThai));
  if (trung) return { loi: `Khách đã có yêu cầu ${trung.maYeuCau} cho gói này đang được xử lý.` };

  const maYeuCau = taoMaYeuCau(ds);
  const yc = {
    id: Date.now(),
    maYeuCau,
    hoTen: khach.hoTen,
    sdt: khach.sdt,
    cccd: khach.cccd,
    diaChi: khach.diaChi,
    tenGoi: goi.tenGoi,
    giaTien: goi.gia,
    trangThai: 'CHO_XU_LY',
    trangThaiThanhToan: 'CHUA_THANH_TOAN',
    ngayTao: new Date().toLocaleDateString('vi-VN'),
    ghiChuNhanVien: '',
    nguon: 'CHAT',
    // Người tư vấn phụ trách luôn đơn này
    phanCong: { taiKhoan: nhanVien.taiKhoan, hoTen: nhanVien.hoTen },
    lichSu: [],
  };
  ghiNhatKy(yc, 'TIẾP NHẬN', 'Tạo từ cuộc chat tư vấn', nhanVien.hoTen);
  localStorage.setItem(KEY_YC, JSON.stringify([...ds, yc]));
  return { maYeuCau };
};

// ----- Lịch hẹn lắp đặt -----
export const dinhDangLich = (thoiGian) =>
  new Date(thoiGian).toLocaleString('vi-VN', {
    weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });

// Đặt mới hoặc đổi lịch. thoiGian có dạng "2026-12-01T09:00" (giờ trên máy)
export const henLichLapDat = (id, thoiGian, ghiChu, nhanVien) =>
  suaYeuCau(id, (yc) => {
    if (yc.phanCong?.taiKhoan !== nhanVien.taiKhoan) return 'Đơn này không được giao cho bạn.';
    if (!coHenLich(yc)) return 'Loại yêu cầu này không cần hẹn lịch.';
    if (yc.trangThai !== 'DA_DUYET') return 'Chỉ hẹn lịch cho đơn đã duyệt.';
    const moc = new Date(thoiGian).getTime();
    if (!thoiGian || Number.isNaN(moc)) return 'Vui lòng chọn ngày giờ hẹn.';
    if (moc <= Date.now()) return 'Thời gian hẹn phải sau thời điểm hiện tại.';
    const henMoi = laDangKy(yc) ? 'HẸN LỊCH LẮP ĐẶT' : 'HẸN LỊCH KỸ THUẬT';
    const hanhDong = yc.lichHen ? 'ĐỔI LỊCH HẸN' : henMoi;
    yc.lichHen = { thoiGian, ghiChu: ghiChu.trim() };
    ghiNhatKy(yc, hanhDong, [dinhDangLich(thoiGian), ghiChu.trim()].filter(Boolean).join(' - '), nhanVien.hoTen);
    return null;
  });
