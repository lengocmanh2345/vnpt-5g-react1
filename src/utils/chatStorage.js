import { API_URL } from './api';
// Chat lưu trong MySQL qua API. Giữ nguyên các hàm đồng bộ cũ để các trang không phải sửa:
// dữ liệu nằm trong bộ nhớ đệm, được làm mới mỗi 2 giây; thao tác ghi cập nhật đệm ngay (lạc quan)
// rồi gửi lên server ở nền.
const KEY_GUEST_ID = 'guestId';

let tinNhan = [];
let phien = {}; // { maChat: { aiTat, phuTrach: { taiKhoan, hoTen } | null } }
let dauVan = '';
let daTai = false;
let dangGui = 0;
let hen = null;
const nguoiNghe = new Set();
const bao = () => nguoiNghe.forEach((f) => f());

const taoMa = (soByte) =>
  Array.from(crypto.getRandomValues(new Uint8Array(soByte)))
    .map((b) => b.toString(16).padStart(2, '0')).join('').toUpperCase();

export const layGuestId = () => {
  let id = localStorage.getItem(KEY_GUEST_ID);
  if (!id || !/^GUEST-[0-9A-F]{8}$/.test(id)) {
    id = `GUEST-${taoMa(4)}`;
    localStorage.setItem(KEY_GUEST_ID, id);
  }
  return id;
};

const layToken = () => localStorage.getItem('token');
const layUser = () => { try { return JSON.parse(localStorage.getItem('user') || 'null'); } catch { return null; } };
const layVaiTro = () => (layToken() ? layUser()?.role : undefined);

export const layNguoiDung = () => {
  const u = layUser();
  if (layToken() && u?.role === 'customer') {
    return { maChat: u.username || u.phone, hoTen: u.name || 'Khách hàng', loaiKhach: 'THANH_VIEN', id: u.id };
  }
  const maChat = layGuestId();
  return { maChat, hoTen: `Khách ${maChat}`, loaiKhach: 'GUEST' };
};

export const laGuest = (maChat) => String(maChat).startsWith('GUEST');

// ---------- Gọi API ----------
const goiApi = async (duong, phuongThuc = 'GET', body) => {
  const token = layToken();
  const res = await fetch(`${API_URL}${duong}`, {
    method: phuongThuc,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || data.error || 'Có lỗi xảy ra.');
  return data;
};

export const lamMoiChat = async () => {
  if (dangGui > 0) return; // đang gửi lên server: tránh ghi đè bản lạc quan
  const vaiTro = layVaiTro();
  const duong = vaiTro === 'admin' || vaiTro === 'staff' ? '/chat/all'
    : vaiTro === 'customer' ? '/chat/mine' : `/chat/guest/${layGuestId()}`;
  try {
    const data = await goiApi(duong);
    if (dangGui > 0) return;
    const dau = JSON.stringify(data);
    if (dau !== dauVan || !daTai) {
      dauVan = dau; tinNhan = data.tinNhan || []; phien = data.phien || {}; daTai = true;
      bao();
    }
  } catch (e) { console.error('Không tải được chat:', e.message); }
};

// Chạy một thao tác ghi ở nền. Lỗi thì hoàn tác (tải lại từ server).
export const goiChat = async (duong, phuongThuc, body) => {
  dangGui += 1;
  let loi = null;
  try { await goiApi(duong, phuongThuc, body); } catch (e) { loi = e; console.error('Lỗi chat:', e.message); }
  dangGui -= 1;
  if (loi) { dauVan = ''; }
  await lamMoiChat();
  return loi ? loi.message : null;
};

export const layPhien = (maChat) => phien[maChat];
export const capNhatPhien = (maChat, thayDoi) => {
  phien = { ...phien, [maChat]: { aiTat: false, phuTrach: null, ...phien[maChat], ...thayDoi } };
  bao();
};

const enc = encodeURIComponent;

// ---------- Hàm cũ (giữ nguyên tên, chạy đồng bộ trên bộ nhớ đệm) ----------
export const docTatCa = () => tinNhan;

export const docHoiThoai = (maChat) =>
  tinNhan.filter((t) => t.sdt === maChat).sort((a, b) => a.thoiDiem - b.thoiDiem);

export const themTinNhan = (tin) => {
  const bayGio = Date.now();
  const tinMoi = {
    id: `${bayGio}-${taoMa(4)}`, thoiDiem: bayGio, ngayTao: new Date(bayGio).toLocaleString('vi-VN'),
    ...tin,
  };
  tinNhan = [...tinNhan, tinMoi];
  bao();
  // Tin của nhân viên, hoặc của khách đã đăng nhập: gửi bằng tài khoản. Còn lại là khách vãng lai.
  const dungTaiKhoan = tin.loai === 'admin' || layVaiTro() === 'customer';
  if (dungTaiKhoan) {
    goiChat('/chat', 'POST', { message: tin.noiDung, client_id: tinMoi.id, chat_key: tin.sdt, ho_ten: tin.hoTen });
  } else {
    goiChat('/chat/guest', 'POST', { guest_id: tin.sdt, message: tin.noiDung, client_id: tinMoi.id, loai: tin.loai });
  }
  return tinMoi;
};

const capNhatTin = (dieuKien, thayDoi, duong, phuongThuc = 'PUT') => {
  if (!tinNhan.some(dieuKien)) return;
  tinNhan = tinNhan.map((t) => (dieuKien(t) ? { ...t, ...thayDoi } : t));
  bao();
  goiChat(duong, phuongThuc);
};

export const danhDauDaDoc = (maChat) =>
  capNhatTin((t) => t.sdt === maChat && t.loai === 'khach' && !t.daDoc, { daDoc: true }, `/chat/${enc(maChat)}/read`);

export const danhDauKhachDaXem = (maChat) =>
  capNhatTin((t) => t.sdt === maChat && t.loai === 'admin' && !t.khachDaXem, { khachDaXem: true }, `/chat/${enc(maChat)}/seen`);

export const danhDauDaPhanHoi = (maChat) =>
  capNhatTin((t) => t.sdt === maChat && t.loai === 'khach' && t.trangThai !== 'DA_PHAN_HOI', { trangThai: 'DA_PHAN_HOI' }, `/chat/${enc(maChat)}/answered`);

export const aiDangBat = (maChat) => !phien[maChat]?.aiTat;

export const datCheDoAI = (maChat, bat) => {
  if (aiDangBat(maChat) === !!bat) return;
  capNhatPhien(maChat, { aiTat: !bat });
  goiChat(`/chat/${enc(maChat)}/ai`, 'PUT', { bat: !!bat });
};

export const xoaHoiThoai = (maChat) => {
  tinNhan = tinNhan.filter((t) => t.sdt !== maChat);
  const { [maChat]: _bo, ...conLai } = phien;
  phien = conLai;
  bao();
  goiChat(`/chat/${enc(maChat)}`, 'DELETE');
};

export const theoDoiThayDoi = (callback) => {
  nguoiNghe.add(callback);
  if (!hen) hen = setInterval(lamMoiChat, 2000);
  lamMoiChat();
  return () => {
    nguoiNghe.delete(callback);
    if (!nguoiNghe.size && hen) { clearInterval(hen); hen = null; }
  };
};
