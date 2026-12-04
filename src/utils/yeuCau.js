import { goiApi, layToken, layUser } from './api';

export const LOAI_YEU_CAU = {
  DANG_KY: { ten: 'Đăng ký mới', icon: '🆕', color: 'bg-green-100 text-green-700' },
  DOI_GOI: { ten: 'Đổi gói cước', icon: '🔄', color: 'bg-blue-100 text-blue-700' },
  NGUNG_DV: { ten: 'Ngừng dịch vụ', icon: '⏹️', color: 'bg-slate-100 text-slate-700' },
  BAO_SU_CO: { ten: 'Báo sự cố', icon: '🛠️', color: 'bg-red-100 text-red-700' },
};

// Mã trạng thái KHỚP với database (cột service_requests.status)
export const DANH_SACH_TRANG_THAI = [
  { ma: 'CHO_XU_LY', text: 'Chờ xử lý', color: 'bg-yellow-100 text-yellow-700' },
  { ma: 'DA_LIEN_HE', text: 'Đã liên hệ', color: 'bg-blue-100 text-blue-700' },
  { ma: 'DA_DUYET', text: 'Đã duyệt', color: 'bg-teal-100 text-teal-700' },
  { ma: 'CAN_BO_SUNG', text: 'Cần bổ sung', color: 'bg-orange-100 text-orange-700' },
  { ma: 'HOAN_TAT', text: 'Hoàn tất', color: 'bg-green-100 text-green-700' },
  { ma: 'TU_CHOI', text: 'Từ chối', color: 'bg-red-100 text-red-700' },
  { ma: 'DA_HUY', text: 'Đã hủy', color: 'bg-slate-100 text-slate-600' },
];

// Báo sự cố dùng tên riêng cho 2 trạng thái
const TEN_SU_CO = { DA_LIEN_HE: 'Đang khắc phục', HOAN_TAT: 'Đã khắc phục' };

export const getTrangThaiInfo = (trangThai, loai) => {
  const t = DANH_SACH_TRANG_THAI.find((x) => x.ma === trangThai) || DANH_SACH_TRANG_THAI[0];
  return loai === 'BAO_SU_CO' && TEN_SU_CO[trangThai] ? { ...t, text: TEN_SU_CO[trangThai] } : t;
};

// Phương thức thanh toán khách chọn khi đăng ký – chỉ MÔ PHỎNG, không có giao dịch thật
export const layThanhToan = (yc) => /thanh toán \(mô phỏng\):\s*([^.]+)/i.exec(yc?.ghiChuKhach || '')?.[1] || null;

export const layLoai = (yc) => yc?.loaiYeuCau || 'DANG_KY';
export const laDangKy = (yc) => layLoai(yc) === 'DANG_KY';
export const daKetThuc = (trangThai) => ['HOAN_TAT', 'TU_CHOI', 'DA_HUY'].includes(trangThai);
// Loại yêu cầu có hẹn lịch: đăng ký mới (lắp đặt) và báo sự cố (kỹ thuật viên). Dùng yc.lichHen để biết đã có lịch chưa.
export const coHenLich = (yc) => ['DANG_KY', 'BAO_SU_CO'].includes(layLoai(yc));

export const tenHanhDong = (hanhDong) => {
  const map = {
    TAO_MOI: 'Tạo yêu cầu', PHAN_CONG: 'Phân công nhân viên', DOI_TRANG_THAI: 'Cập nhật trạng thái',
    HEN_LICH: 'Hẹn lịch', GUI_BO_SUNG: 'Khách gửi bổ sung', HUY: 'Khách hủy yêu cầu',
  };
  return map[hanhDong] || hanhDong;
};

export const dinhDangLich = (isoString) => {
  if (!isoString) return '';
  return new Date(isoString).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric' });
};

// ---------- Gọi API ----------
const layVaiTro = () => layUser()?.role;

const goi = async (duong, phuongThuc = 'GET', body) => {
  if (!layToken()) throw new Error('Vui lòng đăng nhập.');
  return goiApi(duong, { method: phuongThuc, body });
};

// ---------- Bộ nhớ đệm + tự làm mới (thay cho localStorage + sự kiện storage) ----------
// Các trang vẫn gọi docYeuCau() (đồng bộ) và theoDoiYeuCau(callback) như trước.
let boNho = [];
let daTaiLanDau = false;
let dauVan = '';
let hen = null;
const nguoiNghe = new Set();

export const docYeuCau = () => boNho;
export const daTaiYeuCau = () => daTaiLanDau;

export const lamMoiYeuCau = async () => {
  const vaiTro = layVaiTro();
  if (!layToken() || !vaiTro) {
    if (boNho.length) { boNho = []; dauVan = ''; nguoiNghe.forEach((f) => f()); }
    return;
  }
  try {
    const ds = await goi(vaiTro === 'customer' ? '/requests/mine' : '/requests');
    const dau = JSON.stringify(ds);
    if (dau !== dauVan || !daTaiLanDau) {
      dauVan = dau; boNho = ds; daTaiLanDau = true;
      nguoiNghe.forEach((f) => f());
    }
  } catch (e) { console.error('Không tải được yêu cầu:', e.message); }
};

export const theoDoiYeuCau = (callback) => {
  nguoiNghe.add(callback);
  if (!hen) hen = setInterval(lamMoiYeuCau, 2000);
  lamMoiYeuCau();
  return () => {
    nguoiNghe.delete(callback);
    if (!nguoiNghe.size && hen) { clearInterval(hen); hen = null; }
  };
};

// ---------- Thao tác. Quy ước: hàm trả về null nếu thành công, chuỗi lỗi nếu thất bại ----------
const thaoTac = async (fn) => {
  try { await fn(); await lamMoiYeuCau(); return null; } catch (e) { return e.message; }
};

export const taoYeuCauTuChat = async (packageId, note, loaiYeuCau = 'DANG_KY') => {
  try {
    const data = await goi('/requests', 'POST', { package_id: packageId, note, loai_yeu_cau: loaiYeuCau });
    await lamMoiYeuCau();
    return { success: true, message: 'Đăng ký thành công!', maYeuCau: data.maYeuCau };
  } catch (error) { return { success: false, message: error.message }; }
};

export const henLichLapDat = (requestId, thoiGian, ghiChu) =>
  thaoTac(() => goi(`/requests/${requestId}/appointment`, 'POST', { appointment_date: thoiGian, note: ghiChu }));

export const chuyenTrangThai = (requestId, trangThaiMoi, ghiChu = '') =>
  thaoTac(() => goi(`/requests/${requestId}/status`, 'PATCH', { status: trangThaiMoi, staff_note: ghiChu }));

// nhanVien: chuỗi tài khoản hoặc đối tượng { taiKhoan } / { id }
export const phanCongYeuCau = (requestId, nhanVien) => {
  const body = typeof nhanVien === 'object' && nhanVien
    ? (nhanVien.id ? { staff_id: nhanVien.id } : { staff_username: nhanVien.taiKhoan })
    : { staff_username: nhanVien };
  return thaoTac(() => goi(`/requests/${requestId}/assign`, 'PATCH', body));
};

export const guiBoSung = (requestId, noiDung, { diaChi, cccd } = {}) =>
  thaoTac(() => goi(`/requests/${requestId}/supplement`, 'POST', { noi_dung: noiDung, dia_chi: diaChi || undefined, cccd: cccd || undefined }));

export const huyYeuCau = (requestId) =>
  thaoTac(() => goi(`/requests/${requestId}/cancel`, 'PATCH'));

