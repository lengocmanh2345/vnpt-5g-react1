// Mỗi cuộc chat chỉ có một nhân viên phụ trách (lưu trong MySQL, bảng chat_state)
import { layPhien, capNhatPhien, goiChat } from './chatStorage';

const enc = encodeURIComponent;

// Người đang phụ trách ({ taiKhoan, hoTen }) hoặc null. Tài khoản bị khóa thì server trả null.
export const layPhuTrach = (maChat) => layPhien(maChat)?.phuTrach || null;

// Chat chưa ai nhận hoặc của chính mình thì mới tính là việc của mình
export const chatCuaToiHoacTrong = (maChat, taiKhoan) => {
  const nguoi = layPhuTrach(maChat);
  return !nguoi || nguoi.taiKhoan === taiKhoan;
};

// Trả về chuỗi lỗi, hoặc null nếu thành công (cập nhật ngay, server xác nhận ở nền)
export const nhanChat = (maChat, nhanVien) => {
  const nguoi = layPhuTrach(maChat);
  if (nguoi && nguoi.taiKhoan !== nhanVien.taiKhoan) return `${nguoi.hoTen} đã nhận cuộc chat này.`;
  capNhatPhien(maChat, { phuTrach: { taiKhoan: nhanVien.taiKhoan, hoTen: nhanVien.hoTen } });
  goiChat(`/chat/${enc(maChat)}/claim`, 'POST');
  return null;
};

export const traChat = (maChat, nhanVien) => {
  if (layPhuTrach(maChat)?.taiKhoan !== nhanVien.taiKhoan) return 'Bạn không phụ trách cuộc chat này.';
  capNhatPhien(maChat, { phuTrach: null });
  goiChat(`/chat/${enc(maChat)}/release`, 'POST');
  return null;
};
