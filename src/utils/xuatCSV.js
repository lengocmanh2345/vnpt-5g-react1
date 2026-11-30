// Xuất danh sách yêu cầu ra file CSV để mở bằng Excel
import { getTrangThaiInfo, dinhDangLich } from './yeuCau';

// Nếu Excel dồn tất cả vào một cột thì đổi thành ';'
const DAU_PHAN_CACH = ',';

const THANH_TOAN = {
  DA_THANH_TOAN: 'Đã thanh toán',
  THANH_TOAN_KHI_LAP_DAT: 'Trả khi lắp đặt',
  CHUA_THANH_TOAN: 'Chưa thanh toán',
};

const boc = (chuoi) => `"${chuoi.replace(/"/g, '""')}"`;

const o = (giaTri) => {
  let s = String(giaTri ?? '');
  // Chặn nội dung khách nhập bị Excel hiểu thành công thức
  if (/^\s*[=+\-@]/.test(s) || /^[\t\r]/.test(s)) s = `'${s}`;
  return boc(s);
};

// Giữ số 0 ở đầu số điện thoại khi mở bằng Excel
const oSoDienThoai = (sdt) => (/^\d+$/.test(String(sdt)) ? boc(`="${sdt}"`) : o(sdt));

// Mỗi cột: [tiêu đề, hàm lấy giá trị, cách ghi]. Không xuất CCCD để hạn chế lộ thông tin
const CAC_COT = [
  ['Mã yêu cầu', (y) => y.maYeuCau],
  ['Ngày tạo', (y) => y.ngayTao],
  ['Khách hàng', (y) => y.hoTen],
  ['Số điện thoại', (y) => y.sdt, oSoDienThoai],
  ['Địa chỉ', (y) => y.diaChi],
  ['Gói cước', (y) => y.tenGoi],
  ['Giá (đ)', (y) => y.giaTien],
  ['Thanh toán', (y) => THANH_TOAN[y.trangThaiThanhToan] || 'Chưa xác định'],
  ['Trạng thái', (y) => getTrangThaiInfo(y.trangThai).text],
  ['Người xử lý', (y) => y.phanCong?.hoTen || 'Chưa phân công'],
  ['Nguồn', (y) => (y.nguon === 'CHAT' ? 'Tư vấn qua chat' : 'Đăng ký trên web')],
  ['Lịch lắp đặt', (y) => (y.lichHen ? dinhDangLich(y.lichHen.thoiGian) : '')],
  ['Số sao đánh giá', (y) => y.danhGia?.soSao],
  ['Phản hồi cho khách', (y) => y.ghiChuNhanVien],
];

export const taoCSV = (danhSach) =>
  [
    CAC_COT.map(([tieuDe]) => o(tieuDe)),
    ...danhSach.map((yc) => CAC_COT.map(([, lay, ghi = o]) => ghi(lay(yc)))),
  ]
    .map((dong) => dong.join(DAU_PHAN_CACH))
    .join('\r\n');

export const taiCSV = (danhSach) => {
  // \uFEFF giúp Excel đọc đúng tiếng Việt
  const blob = new Blob(['\uFEFF' + taoCSV(danhSach)], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const d = new Date();
  const ngay = [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
  link.href = url;
  link.download = `yeu-cau-5G_${ngay}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};