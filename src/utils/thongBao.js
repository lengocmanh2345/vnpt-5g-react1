// Thông báo cho khách, lấy từ nhật ký xử lý của các đơn
import { docYeuCau } from './yeuCau';

const KEY = 'thongBaoDaDoc';

// Chỉ báo những việc phía VNPT làm; việc khách tự làm và việc nội bộ thì bỏ qua
const NOI_DUNG = {
  DA_LIEN_HE: { icon: '📞', tieuDe: 'Nhân viên đã liên hệ' },
  CAN_BO_SUNG: { icon: '⚠️', tieuDe: 'Cần bạn bổ sung thông tin' },
  DA_DUYET: { icon: '✅', tieuDe: 'Yêu cầu đã được duyệt' },
  HOAN_TAT: { icon: '🎉', tieuDe: 'Đã hoàn tất, mời bạn đánh giá' },
  TU_CHOI: { icon: '❌', tieuDe: 'Yêu cầu bị từ chối' },
  'HẸN LỊCH LẮP ĐẶT': { icon: '📅', tieuDe: 'Bạn có lịch lắp đặt' },
  'ĐỔI LỊCH HẸN': { icon: '📅', tieuDe: 'Lịch lắp đặt đã thay đổi' },
  'TIẾP NHẬN': { icon: '📝', tieuDe: 'Nhân viên đã tạo yêu cầu cho bạn' },
};

const docDaDoc = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {};
  } catch {
    return {};
  }
};

export const layThongBao = (sdt) => {
  const daDoc = new Set(docDaDoc()[sdt] || []);
  return docYeuCau()
    .filter((yc) => yc.sdt === sdt)
    .flatMap((yc) =>
      (yc.lichSu || []).map((ls, i) => {
        const mau = NOI_DUNG[ls.hanhDong];
        // "Tiếp nhận" chỉ cần báo khi nhân viên tạo đơn hộ qua chat
        if (!mau || (ls.hanhDong === 'TIẾP NHẬN' && yc.nguon !== 'CHAT')) return null;
        const ma = `${yc.id}-${i}`; // nhật ký chỉ thêm vào cuối nên mã không đổi
        return {
          ...mau, ma, maYeuCau: yc.maYeuCau, ghiChu: ls.ghiChu,
          thoiGian: ls.thoiGian, thoiDiem: ls.thoiDiem || 0, daDoc: daDoc.has(ma),
        };
      })
    )
    .filter(Boolean)
    .reverse()
    .sort((a, b) => b.thoiDiem - a.thoiDiem); // mới nhất lên đầu
};

export const danhDauThongBaoDaDoc = (sdt, dsMa) => {
  const tatCa = docDaDoc();
  tatCa[sdt] = [...new Set([...(tatCa[sdt] || []), ...dsMa])];
  localStorage.setItem(KEY, JSON.stringify(tatCa));
};
