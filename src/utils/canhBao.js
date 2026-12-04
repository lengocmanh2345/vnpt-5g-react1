// Cảnh báo đơn tồn đọng hoặc quá lịch hẹn
const KET_THUC = ['HOAN_TAT', 'TU_CHOI', 'DA_HUY'];

export const layCanhBao = (yc) => {
  if (!yc || KET_THUC.includes(yc.trangThai)) return null;

  // Có lịch hẹn nhưng đã qua giờ mà đơn vẫn chưa xong
  if (yc.lichHen?.thoiGian && ['DA_LIEN_HE', 'DA_DUYET'].includes(yc.trangThai)) {
    if (new Date(yc.lichHen.thoiGian) < new Date()) return 'Quá lịch hẹn';
  }

  // Quá 3 ngày vẫn chưa được xử lý
  const goc = yc.taoLuc ? new Date(yc.taoLuc) : null;
  if (goc && !isNaN(goc.getTime()) && yc.trangThai === 'CHO_XU_LY') {
    const soNgay = Math.floor((Date.now() - goc.getTime()) / (1000 * 60 * 60 * 24));
    if (soNgay > 3) return `Tồn đọng ${soNgay} ngày`;
  }
  return null;
};
