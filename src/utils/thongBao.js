// Thông báo của khách hàng: lưu trong bảng notifications (MySQL), backend tạo ra
// mỗi khi nhân viên đổi trạng thái hoặc hẹn lịch. Trạng thái "đã đọc" cũng lưu ở máy chủ,
// nên khách đăng nhập trên thiết bị khác vẫn thấy đúng.
import { goiApi, layKhach } from './api';
import { dinhDangLich } from './yeuCau';

const ICON = {
  DA_LIEN_HE: '📞', CAN_BO_SUNG: '⚠️', DA_DUYET: '✅', HOAN_TAT: '🎉', TU_CHOI: '❌', HEN_LICH: '📅',
};
const ICON_SU_CO = { DA_LIEN_HE: '🛠️', HOAN_TAT: '✅' };

let boNho = [];
let dauVan = '';
let hen = null;
const nguoiNghe = new Set();
const bao = () => nguoiNghe.forEach((f) => f());

const chuyenDoi = (n) => ({
  ...n,
  ma: n.id,
  icon: (n.loaiYeuCau === 'BAO_SU_CO' && ICON_SU_CO[n.loai]) || ICON[n.loai] || '🔔',
  thoiGian: dinhDangLich(n.thoiGian),
  thoiDiem: Date.parse(n.thoiGian) || 0,
});

export const lamMoiThongBao = async () => {
  if (!layKhach()) { if (boNho.length) { boNho = []; dauVan = ''; bao(); } return; }
  try {
    const ds = await goiApi('/notifications');
    const dau = JSON.stringify(ds);
    if (dau !== dauVan) { dauVan = dau; boNho = ds.map(chuyenDoi); bao(); }
  } catch (e) { console.error('Không tải được thông báo:', e.message); }
};

export const layThongBao = () => boNho;

export const theoDoiThongBao = (callback) => {
  nguoiNghe.add(callback);
  if (!hen) hen = setInterval(lamMoiThongBao, 5000);
  lamMoiThongBao();
  return () => {
    nguoiNghe.delete(callback);
    if (!nguoiNghe.size && hen) { clearInterval(hen); hen = null; }
  };
};

// dsMa: mảng id thông báo; không truyền thì đánh dấu tất cả
export const danhDauThongBaoDaDoc = async (dsMa) => {
  const ids = dsMa ? new Set(dsMa) : null;
  boNho = boNho.map((t) => (!ids || ids.has(t.ma) ? { ...t, daDoc: true } : t));
  bao();
  try { await goiApi('/notifications/read', { method: 'PATCH', body: dsMa ? { ids: dsMa } : {} }); } catch (e) { console.error(e.message); }
  dauVan = '';
  lamMoiThongBao();
};
