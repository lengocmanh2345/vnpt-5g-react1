// Phần dùng chung cho widget khách và trang Admin.
// Lưu ý: localStorage chỉ đồng bộ giữa các tab cùng trình duyệt, cùng origin.
// Khi có backend, thay nội dung file này bằng các lời gọi API.

const KEY_TIN_NHAN = 'danhSachCauHoi';
const KEY_TAT_AI = 'chatTatAI';
const KEY_GUEST_ID = 'guestId';
const SU_KIEN = 'chat-thay-doi';

const docJSON = (key, macDinh) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? macDinh;
  } catch {
    return macDinh;
  }
};

const ghiJSON = (key, giaTri) => {
  localStorage.setItem(key, JSON.stringify(giaTri));
  window.dispatchEvent(new Event(SU_KIEN)); // báo cho chính tab hiện tại
};

// Mã ngẫu nhiên, chạy được cả trên HTTP
const taoMa = (soByte) =>
  Array.from(crypto.getRandomValues(new Uint8Array(soByte)))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();

export const layGuestId = () => {
  let id = localStorage.getItem(KEY_GUEST_ID);
  if (!id) {
    id = `GUEST-${taoMa(4)}`;
    localStorage.setItem(KEY_GUEST_ID, id);
  }
  return id;
};

export const layNguoiDung = () => {
  const sdt = localStorage.getItem('customerPhone');
  if (sdt && sdt !== 'GUEST') {
    return {
      maChat: sdt,
      hoTen: docJSON('customerInfo', null)?.hoTen || 'Khách hàng',
      loaiKhach: 'THANH_VIEN',
    };
  }
  const maChat = layGuestId();
  return { maChat, hoTen: `Khách ${maChat}`, loaiKhach: 'GUEST' };
};

// "GUEST" (dữ liệu cũ) và "GUEST-xxxx" đều là khách ẩn danh
export const laGuest = (maChat) => String(maChat).startsWith('GUEST');

export const docTatCa = () => docJSON(KEY_TIN_NHAN, []);

export const docHoiThoai = (maChat) =>
  docTatCa()
    .filter((t) => t.sdt === maChat)
    .sort((a, b) => a.thoiDiem - b.thoiDiem || 0);

export const themTinNhan = (tin) => {
  const bayGio = Date.now();
  const tinMoi = {
    id: `${bayGio}-${taoMa(4)}`,
    thoiDiem: bayGio,
    ngayTao: new Date(bayGio).toLocaleString('vi-VN'),
    ...tin,
  };
  ghiJSON(KEY_TIN_NHAN, [...docTatCa(), tinMoi]);
  return tinMoi;
};

export const danhDauDaDoc = (maChat) => {
  let coThayDoi = false;
  const moi = docTatCa().map((t) => {
    if (t.sdt === maChat && t.loai === 'khach' && !t.daDoc) {
      coThayDoi = true;
      return { ...t, daDoc: true };
    }
    return t;
  });
  if (coThayDoi) ghiJSON(KEY_TIN_NHAN, moi); // chỉ ghi khi cần, tránh lặp vô hạn
};

export const danhDauKhachDaXem = (maChat) => {
  let coThayDoi = false;
  const moi = docTatCa().map((t) => {
    if (t.sdt === maChat && t.loai === 'admin' && !t.khachDaXem) {
      coThayDoi = true;
      return { ...t, khachDaXem: true };
    }
    return t;
  });
  if (coThayDoi) ghiJSON(KEY_TIN_NHAN, moi); // chỉ ghi khi cần
};

export const danhDauDaPhanHoi = (maChat) => {
  ghiJSON(
    KEY_TIN_NHAN,
    docTatCa().map((t) =>
      t.sdt === maChat && t.loai === 'khach' ? { ...t, trangThai: 'DA_PHAN_HOI' } : t
    )
  );
};

export const aiDangBat = (maChat) => !docJSON(KEY_TAT_AI, {})[maChat];

export const datCheDoAI = (maChat, bat) => {
  const ds = docJSON(KEY_TAT_AI, {});
  if (bat) delete ds[maChat];
  else ds[maChat] = true;
  ghiJSON(KEY_TAT_AI, ds);
};

export const xoaHoiThoai = (maChat) => {
  ghiJSON(KEY_TIN_NHAN, docTatCa().filter((t) => t.sdt !== maChat));
  datCheDoAI(maChat, true);
};

// Gọi callback khi dữ liệu đổi. Trả về hàm hủy đăng ký.
export const theoDoiThayDoi = (callback) => {
  window.addEventListener('storage', callback); // từ tab khác
  window.addEventListener(SU_KIEN, callback); // từ tab hiện tại
  const duPhong = setInterval(callback, 2000);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener(SU_KIEN, callback);
    clearInterval(duPhong);
  };
};
