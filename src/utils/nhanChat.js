// Mỗi cuộc chat chỉ có một nhân viên phụ trách
import { layDanhSachNhanVien } from './auth';

const KEY = 'chatPhuTrach';

const docTatCaPhuTrach = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {};
  } catch {
    return {};
  }
};

const ghi = (ds) => localStorage.setItem(KEY, JSON.stringify(ds));

// Người đang phụ trách. Tài khoản đã bị khóa thì coi như chưa ai nhận
export const layPhuTrach = (maChat) => {
  const nguoi = docTatCaPhuTrach()[maChat];
  if (!nguoi) return null;
  return layDanhSachNhanVien().find((n) => n.taiKhoan === nguoi.taiKhoan && !n.biKhoa) || null;
};

// Chat chưa ai nhận hoặc của chính mình thì mới tính là việc của mình
export const chatCuaToiHoacTrong = (maChat, taiKhoan) => {
  const nguoi = layPhuTrach(maChat);
  return !nguoi || nguoi.taiKhoan === taiKhoan;
};

// Trả về chuỗi lỗi, hoặc null nếu thành công
export const nhanChat = (maChat, nhanVien) => {
  const nguoi = layPhuTrach(maChat);
  if (nguoi && nguoi.taiKhoan !== nhanVien.taiKhoan) return `${nguoi.hoTen} đã nhận cuộc chat này.`;
  ghi({ ...docTatCaPhuTrach(), [maChat]: { taiKhoan: nhanVien.taiKhoan } });
  return null;
};

export const traChat = (maChat, nhanVien) => {
  if (layPhuTrach(maChat)?.taiKhoan !== nhanVien.taiKhoan) return 'Bạn không phụ trách cuộc chat này.';
  const ds = docTatCaPhuTrach();
  delete ds[maChat];
  ghi(ds);
  return null;
};
