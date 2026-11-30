// Cảnh báo đơn lâu không được xử lý
import { daKetThuc } from './yeuCau';

// Số ngày không có tiến triển thì bị cảnh báo (đổi thành 0 để thử)
export const SO_NGAY_CANH_BAO = 3;

const MOT_NGAY = 24 * 60 * 60 * 1000;

// Đọc ngày dạng dd/mm/yyyy trong dữ liệu cũ
const docNgay = (chuoi) => {
  const m = String(chuoi || '').match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  return m ? new Date(+m[3], m[2] - 1, +m[1]).getTime() : 0;
};

// Lần gần nhất đơn có tiến triển. Việc phân công không tính là đã xử lý
const mocGanNhat = (yc) => {
  const taoLuc = Number(yc.id) > 1e12 ? Number(yc.id) : docNgay(yc.ngayTao);
  const cacMoc = (yc.lichSu || [])
    .filter((ls) => ls.hanhDong !== 'PHÂN CÔNG')
    // Dòng "Tiếp nhận" là lúc tạo đơn, đã tính ở taoLuc
    .filter((ls) => ls.hanhDong !== 'TIẾP NHẬN')
    .map((ls) => ls.thoiDiem || docNgay(ls.thoiGian));
  return Math.max(taoLuc, ...cacMoc);
};

// Trả về nội dung cảnh báo, hoặc null nếu đơn bình thường
export const layCanhBao = (yc, bayGio = Date.now()) => {
  if (daKetThuc(yc.trangThai)) return null;

  // Đơn đã hẹn lịch thì xét theo giờ hẹn
  if (yc.trangThai === 'DA_DUYET' && yc.lichHen) {
    return new Date(yc.lichHen.thoiGian).getTime() < bayGio ? 'Quá lịch lắp đặt' : null;
  }

  const moc = mocGanNhat(yc);
  if (!moc) return null;
  const soNgay = Math.max(0, Math.floor((bayGio - moc) / MOT_NGAY));
  if (soNgay < SO_NGAY_CANH_BAO) return null;
  return yc.trangThai === 'CAN_BO_SUNG' ? `Chờ khách bổ sung ${soNgay} ngày` : `Tồn ${soNgay} ngày`;
};