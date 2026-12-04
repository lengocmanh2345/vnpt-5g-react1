export const taiCSV = (danhSach) => {
  if (!danhSach || danhSach.length === 0) return;

  // Định nghĩa các cột
  const headers = ['Mã YC', 'Khách hàng', 'SĐT', 'Gói cước', 'Trạng thái', 'Ngày tạo', 'Người xử lý'];
  
  // Map dữ liệu
  const rows = danhSach.map(yc => [
    yc.maYeuCau || '',
    yc.hoTen || '',
    yc.sdt || '',
    yc.tenGoi || '',
    yc.trangThai || '',
    yc.ngayTao || '',
    yc.phanCong?.hoTen || 'Chưa phân công'
  ]);

  // Tạo nội dung CSV (thêm BOM để Excel đọc được tiếng Việt)
  const csvContent = "\uFEFF" + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');

  // Tạo file và tải xuống
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `Danh_sach_yeu_cau_${new Date().getTime()}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};