// Các hàm tiện ích xử lý ngày tháng cho bộ lọc và biểu mẫu

// 1. Lấy ngày hôm nay dưới dạng chuỗi YYYY-MM-DD (dùng cho input type="date")
export const homNay = () => {
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const dd = String(today.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

// 2. Lùi ngày so với hiện tại (VD: luiNgay(7) => ngày của 7 ngày trước)
export const luiNgay = (soNgay) => {
  const date = new Date();
  date.setDate(date.getDate() - soNgay);
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

// 3. Định dạng ngày từ YYYY-MM-DD sang DD/MM/YYYY để hiển thị
export const dinhDangNgay = (ngayStr) => {
  if (!ngayStr) return '';
  const [y, m, d] = ngayStr.split('-');
  return `${d}/${m}/${y}`;
};

// 4. Hàm lọc dữ liệu theo khoảng thời gian (dùng trong QuanLyYeuCauPage)
export const trongKhoang = (item, tuNgay, denNgay) => {
  if (!tuNgay && !denNgay) return true;
  if (!item || !item.ngayTao) return true;

  let itemDate;
  
  // Kiểm tra xem item.ngayTao đang ở định dạng nào (DD/MM/YYYY hay YYYY-MM-DD)
  if (item.ngayTao.includes('/')) {
    const [d, m, y] = item.ngayTao.split('/');
    itemDate = new Date(`${y}-${m}-${d}`);
  } else {
    itemDate = new Date(item.ngayTao);
  }

  // Nếu ngày tạo không hợp lệ, bỏ qua bộ lọc
  if (isNaN(itemDate.getTime())) return true;

  if (tuNgay) {
    const fromDate = new Date(tuNgay);
    fromDate.setHours(0, 0, 0, 0);
    if (itemDate < fromDate) return false;
  }

  if (denNgay) {
    const toDate = new Date(denNgay);
    toDate.setHours(23, 59, 59, 999);
    if (itemDate > toDate) return false;
  }

  return true;
};

// 5. Lấy ngày đầu tháng và ngày cuối tháng (phục vụ các nút bấm nhanh nếu có)
export const layKhoangThangNay = () => {
  const now = new Date();
  const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
  const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  
  const format = (date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  return {
    tu: format(firstDay),
    den: format(lastDay)
  };
};

// 6. Hàm lấy ngày hiện tại kèm giờ phút (dùng cho nhật ký)
export const layThoiGianHienTai = () => {
  const now = new Date();
  return now.toLocaleString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
};