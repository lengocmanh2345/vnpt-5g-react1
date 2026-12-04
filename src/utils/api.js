// Điểm gọi API duy nhất của frontend.
// Địa chỉ backend lấy từ biến môi trường VITE_API_URL (file .env), không viết cứng trong code.
// Lưu ý: trình duyệt chỉ giữ token đăng nhập và thông tin hiển thị (tên, vai trò);
// mọi dữ liệu nghiệp vụ đều nằm trong MySQL và được backend kiểm tra quyền.
export const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/$/, '');

// Khi backend được mở ra Internet qua ngrok (gói miễn phí), ngrok chèn một trang cảnh báo
// trước mọi request trừ khi request có header 'ngrok-skip-browser-warning'.
// Hàm này gắn header đó cho MỌI lời gọi tới API_URL (kể cả các trang dùng fetch trực tiếp).
// Chạy ở máy (localhost) thì không làm gì.
export const ganHeaderNgrok = () => {
  if (!/ngrok/i.test(API_URL) || window.__daGanNgrok) return;
  window.__daGanNgrok = true;
  const fetchGoc = window.fetch.bind(window);
  window.fetch = (dichDen, tuyChon = {}) => {
    const url = typeof dichDen === 'string' ? dichDen : dichDen?.url || '';
    if (!url.startsWith(API_URL)) return fetchGoc(dichDen, tuyChon);
    const headers = new Headers(tuyChon.headers || {});
    headers.set('ngrok-skip-browser-warning', '1');
    return fetchGoc(dichDen, { ...tuyChon, headers });
  };
};

export const layToken = () => localStorage.getItem('token');

export const layUser = () => {
  try { return JSON.parse(localStorage.getItem('user') || 'null'); } catch { return null; }
};

export const luuPhien = (token, user) => {
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
};

export const xoaPhien = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
};

// Khách hàng đang đăng nhập (username của khách là số điện thoại), không có thì null
export const layKhach = () => {
  const u = layUser();
  return layToken() && u?.role === 'customer' ? u : null;
};

// Gọi API, tự gắn token. Lỗi thì ném Error với thông báo tiếng Việt từ máy chủ.
export const goiApi = async (duong, { method = 'GET', body } = {}) => {
  const token = layToken();
  let res;
  try {
    res = await fetch(`${API_URL}${duong}`, {
      method,
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('Không thể kết nối đến máy chủ.');
  }
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && token) xoaPhien(); // token hết hạn → đăng xuất
  if (!res.ok) {
    const loi = new Error(data.message || 'Có lỗi xảy ra.');
    loi.status = res.status;
    throw loi;
  }
  return data;
};
