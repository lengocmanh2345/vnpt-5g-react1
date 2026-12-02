// Lọc theo ngày tạo yêu cầu. Ngày dùng dạng 'YYYY-MM-DD' (giống ô chọn ngày của trình duyệt)
const hai = (n) => String(n).padStart(2, '0');

export const dinhDangNgay = (d) => `${d.getFullYear()}-${hai(d.getMonth() + 1)}-${hai(d.getDate())}`;

export const homNay = () => dinhDangNgay(new Date());

// n ngày trước (n = 0 là hôm nay)
export const luiNgay = (n) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return dinhDangNgay(d);
};

// Ngày tạo của yêu cầu: đọc từ ngayTao dạng '2/12/2026' hoặc '02/12/2026'
export function ngayCuaYeuCau(yc) {
  const m = /(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(String(yc?.ngayTao || ''));
  if (m) return `${m[3]}-${hai(m[2])}-${hai(m[1])}`;
  return yc?.id > 1e12 ? dinhDangNgay(new Date(yc.id)) : null; // dự phòng theo id
}

// Không chọn ngày nào thì giữ tất cả
export function trongKhoang(yc, tu, den) {
  if (!tu && !den) return true;
  const ngay = ngayCuaYeuCau(yc);
  if (!ngay) return false;
  return (!tu || ngay >= tu) && (!den || ngay <= den);
}
