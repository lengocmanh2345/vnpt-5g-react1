import { useState, useEffect } from 'react';
import BoLocNgay from '../../components/BoLocNgay';
import { trongKhoang } from '../../utils/locNgay';
import { useNavigate } from 'react-router-dom';
import AdminLayout from '../../components/AdminLayout';
import Toast from '../../components/Toast';
import TheLichHen from '../../components/TheLichHen';
import { NhanLoai, NoiDungYeuCau } from '../../components/ThongTinLoai';
import {
  DANH_SACH_TRANG_THAI, getTrangThaiInfo, tenHanhDong, daKetThuc, LOAI_YEU_CAU, layLoai, laDangKy,
  docYeuCau, theoDoiYeuCau, phanCongYeuCau,
} from '../../utils/yeuCau';
import { layDanhSachNhanVien } from '../../utils/auth';
import { taiCSV } from '../../utils/xuatCSV';
import { layCanhBao } from '../../utils/canhBao';

export default function QuanLyYeuCauPage() {
  const [danhSach, setDanhSach] = useState(() => docYeuCau().reverse());
  const [filterTrangThai, setFilterTrangThai] = useState('ALL');
  const [tuKhoa, setTuKhoa] = useState('');
  const [idChon, setIdChon] = useState(null);
  const [chiTonDong, setChiTonDong] = useState(false);
  const [filterLoai, setFilterLoai] = useState('ALL');
  const [toast, setToast] = useState(null);
  const [ngayLoc, setNgayLoc] = useState({ tu: '', den: '' });

  const navigate = useNavigate();
  // Lấy từ danh sách mới nhất để cửa sổ chi tiết tự cập nhật
  const selectedYC = danhSach.find((y) => y.id === idChon);

  const loadData = () => setDanhSach(docYeuCau().reverse());

  useEffect(() => {
    if (!localStorage.getItem('adminToken')) {
      navigate('/admin/login');
      return;
    }
    return theoDoiYeuCau(() => setDanhSach(docYeuCau().reverse()));
  }, [navigate]);

  const phanCong = (taiKhoan) => {
    const nv = layDanhSachNhanVien().find((n) => n.taiKhoan === taiKhoan && !n.biKhoa);
    if (!nv) return;
    const loi = phanCongYeuCau(selectedYC.id, nv, localStorage.getItem('adminName') || 'Quản trị viên');
    loadData();
    setToast(loi ? { message: loi, type: 'error' } : { message: `Đã giao cho ${nv.hoTen}!`, type: 'success' });
  };

  const getThanhToanInfo = (tt) => {
    switch (tt) {
      case 'DA_THANH_TOAN': return { text: 'Đã TT', color: 'text-green-600 bg-green-50' };
      case 'THANH_TOAN_KHI_LAP_DAT': return { text: 'Trả khi lắp', color: 'text-orange-600 bg-orange-50' };
      case 'CHUA_THANH_TOAN': return { text: 'Chưa TT', color: 'text-red-600 bg-red-50' };
      default: return { text: 'N/A', color: 'text-gray-600 bg-gray-50' };
    }
  };

  // Tìm theo mã đơn, số điện thoại hoặc tên khách
  const tim = tuKhoa.trim().toLowerCase();
  const soTonDong = danhSach.filter((yc) => layCanhBao(yc)).length;
  const filteredData = danhSach.filter((yc) =>
    (!chiTonDong || layCanhBao(yc)) &&
    (filterLoai === 'ALL' || layLoai(yc) === filterLoai) &&
    (filterTrangThai === 'ALL' || yc.trangThai === filterTrangThai) &&
    trongKhoang(yc, ngayLoc.tu, ngayLoc.den) &&
    (!tim || [yc.maYeuCau, yc.sdt, yc.hoTen].some((v) => String(v || '').toLowerCase().includes(tim)))
  );

  return (
    <AdminLayout>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div className="flex flex-wrap gap-3 justify-between items-center mb-4">
        <h1 className="text-3xl font-bold text-gray-800">Quản Lý Yêu Cầu</h1>
        <div className="flex flex-wrap gap-2">
          <input
            type="search"
            value={tuKhoa}
            onChange={(e) => setTuKhoa(e.target.value)}
            placeholder="Tìm mã đơn, SĐT, tên..."
            aria-label="Tìm yêu cầu"
            className="px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-vnpt-blue bg-white w-64"
          />
          <select
            aria-label="Lọc loại yêu cầu"
            className="px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-vnpt-blue bg-white"
            value={filterLoai}
            onChange={(e) => setFilterLoai(e.target.value)}
          >
            <option value="ALL">Tất cả loại yêu cầu</option>
            {Object.entries(LOAI_YEU_CAU).map(([ma, l]) => <option key={ma} value={ma}>{l.ten}</option>)}
          </select>
          <select 
            className="px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-vnpt-blue bg-white"
            value={filterTrangThai}
            onChange={(e) => setFilterTrangThai(e.target.value)}
          >
            <option value="ALL">Tất cả trạng thái</option>
            {DANH_SACH_TRANG_THAI.map((t) => <option key={t.ma} value={t.ma}>{t.text}</option>)}
          </select>
          <button
            type="button"
            onClick={() => taiCSV(filteredData)}
            disabled={filteredData.length === 0}
            className="px-4 py-2 rounded-lg font-bold text-white bg-green-600 hover:bg-green-700 disabled:opacity-40"
          >
            ⬇️ Xuất CSV ({filteredData.length})
          </button>
        </div>
      </div>

      <div className="mb-6">
        <BoLocNgay tu={ngayLoc.tu} den={ngayLoc.den} onChange={setNgayLoc} />
      </div>

      {(soTonDong > 0 || chiTonDong) && (
        <div className="mb-4 flex flex-wrap gap-3 items-center justify-between bg-red-50 border border-red-200 rounded-xl p-4">
          <p className="font-bold text-red-700">⏰ Có {soTonDong} đơn tồn đọng hoặc quá lịch hẹn.</p>
          <button type="button" aria-pressed={chiTonDong} onClick={() => setChiTonDong(!chiTonDong)}
            className="px-4 py-2 rounded-lg font-bold text-sm bg-red-600 text-white">
            {chiTonDong ? 'Hiện tất cả đơn' : 'Chỉ xem đơn tồn đọng'}
          </button>
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-soft overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 text-gray-500 text-sm">
              <th className="p-4 font-semibold">Mã YC</th>
              <th className="p-4 font-semibold">Khách hàng</th>
              <th className="p-4 font-semibold">Loại / Gói cước</th>
              <th className="p-4 font-semibold">Thanh toán</th>
              <th className="p-4 font-semibold">Trạng thái</th>
              <th className="p-4 font-semibold">Người xử lý</th>
              <th className="p-4 font-semibold text-center">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {filteredData.length === 0 ? (
              <tr><td colSpan="7" className="text-center p-8 text-gray-400">Không có dữ liệu</td></tr>
            ) : (
              filteredData.map((yc) => {
                const info = getTrangThaiInfo(yc.trangThai, yc.loaiYeuCau);
                const thanhToanInfo = getThanhToanInfo(yc.trangThaiThanhToan);
                
                return (
                  <tr key={yc.id} className="border-t border-gray-100 hover:bg-gray-50">
                    <td className="p-4 font-bold text-vnpt-blue">{yc.maYeuCau}</td>
                    <td className="p-4">
                      <p className="font-medium">{yc.hoTen}</p>
                      <p className="text-xs text-gray-500">{yc.sdt}</p>
                    </td>
                    <td className="p-4"><NhanLoai yc={yc} /><p className="mt-1">{yc.tenGoi}</p></td>
                    <td className="p-4">
                      {laDangKy(yc) ? (
                        <span className={`px-2 py-1 rounded text-xs font-bold ${thanhToanInfo.color}`}>
                          {thanhToanInfo.text}
                        </span>
                      ) : <span className="text-gray-400">—</span>}
                    </td>
                    <td className="p-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${info.color}`}>
                        {info.text}
                      </span>
                      {layCanhBao(yc) && <p className="mt-2 text-xs font-bold text-red-600">⏰ {layCanhBao(yc)}</p>}
                    </td>
                    <td className="p-4 text-sm">{yc.phanCong?.hoTen || <span className="text-gray-400">Chưa phân công</span>}</td>
                    <td className="p-4 text-center">
                      <button onClick={() => setIdChon(yc.id)} className="bg-vnpt-blue text-white px-4 py-1.5 rounded-lg text-sm font-semibold hover:bg-vnpt-darkBlue transition-colors">
                        Chi tiết
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* MODAL CHI TIẾT & PHÂN CÔNG */}
      {selectedYC && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl w-full max-w-3xl shadow-2xl max-h-[90vh] flex flex-col overflow-hidden">
            
            <div className="flex justify-between items-center p-6 border-b bg-gray-50">
              <h2 className="text-xl font-bold text-gray-800">Chi tiết Yêu cầu: <span className="text-vnpt-blue">{selectedYC.maYeuCau}</span></h2>
              <button onClick={() => setIdChon(null)} className="text-gray-400 hover:text-red-500 text-3xl font-bold leading-none">&times;</button>
            </div>

            <div className="p-6 overflow-y-auto flex-1 flex flex-col md:flex-row gap-8">
              
              <div className="w-full md:w-1/2 space-y-4">
                <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-100">
                  <h3 className="font-bold text-vnpt-blue mb-3 border-b border-blue-200 pb-2">Thông tin khách hàng</h3>
                  <p><span className="text-gray-500 text-sm">Họ tên:</span> <br/><strong className="text-lg">{selectedYC.hoTen}</strong></p>
                  <p className="mt-2"><span className="text-gray-500 text-sm">SĐT:</span> <br/><strong className="text-lg text-vnpt-blue">{selectedYC.sdt}</strong></p>
                  <p className="mt-2"><span className="text-gray-500 text-sm">CCCD:</span> <br/><strong>{selectedYC.cccd || 'Chưa cung cấp'}</strong></p>
                  <p className="mt-2"><span className="text-gray-500 text-sm">Địa chỉ:</span> <br/><strong>{selectedYC.diaChi}</strong></p>
                </div>
                
                <div className="bg-orange-50/50 p-4 rounded-xl border border-orange-100">
                  <h3 className="font-bold text-vnpt-orange mb-2 border-b border-orange-200 pb-2">Nội dung yêu cầu</h3>
                  <div className="mb-2"><NhanLoai yc={selectedYC} /></div>
                  <p className="font-bold text-lg">{selectedYC.tenGoi}</p>
                  <NoiDungYeuCau yc={selectedYC} />
                  {selectedYC.giaTien != null && (
                    <p className="text-sm text-gray-500 mt-1">Giá: <strong className="text-vnpt-orange">{selectedYC.giaTien.toLocaleString('vi-VN')}đ</strong></p>
                  )}
                  {laDangKy(selectedYC) && <div className="mt-2 flex items-center gap-2">
                    <span className="text-sm text-gray-500">Thanh toán:</span>
                    <span className={`px-2 py-1 rounded text-xs font-bold ${getThanhToanInfo(selectedYC.trangThaiThanhToan).color}`}>
                      {getThanhToanInfo(selectedYC.trangThaiThanhToan).text}
                    </span>
                  </div>}
                  <p className="text-sm text-gray-500 mt-1">Ngày tạo: {selectedYC.ngayTao}</p>
                </div>

                {selectedYC.danhGia && (
                  <div className="bg-yellow-50 p-4 rounded-xl border border-yellow-200">
                    <h3 className="font-bold text-yellow-800 mb-2 border-b border-yellow-200 pb-2">Đánh giá từ khách hàng</h3>
                    <div className="text-yellow-500 text-2xl mb-1">
                      {'★'.repeat(selectedYC.danhGia.soSao)}{'☆'.repeat(5 - selectedYC.danhGia.soSao)}
                    </div>
                    <p className="text-sm text-gray-700 italic">"{selectedYC.danhGia.binhLuan || 'Không có bình luận'}"</p>
                  </div>
                )}
              </div>

              <div className="w-full md:w-1/2 flex flex-col">
                <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 mb-4 flex-1">
                  {selectedYC.lichHen && <div className="mb-4"><TheLichHen lichHen={selectedYC.lichHen} loai={selectedYC.loaiYeuCau} /></div>}
                  <h3 className="font-bold text-gray-700 mb-3 border-b pb-2">Nhật ký xử lý</h3>
                  {selectedYC.lichSu && selectedYC.lichSu.length > 0 ? (
                    <ul className="space-y-3">
                      {selectedYC.lichSu.map((ls, idx) => (
                        <li key={idx} className="text-sm bg-white p-2 rounded shadow-sm border border-gray-100">
                          <span className="text-xs text-gray-400 block mb-1">{ls.thoiGian}</span>
                          <span className="font-bold text-vnpt-blue block">{tenHanhDong(ls.hanhDong, selectedYC.loaiYeuCau)} • {ls.nhanVien}</span>
                          {ls.ghiChu && <span className="text-gray-600 italic">"{ls.ghiChu}"</span>}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-gray-400 italic">Chưa có lịch sử xử lý.</p>
                  )}
                </div>

                {!daKetThuc(selectedYC.trangThai) ? (
                  <div>
                    <label htmlFor="phanCong" className="block text-sm font-bold text-gray-700 mb-2">Phân công nhân viên</label>
                    <select
                      id="phanCong"
                      value={selectedYC.phanCong?.taiKhoan || ''}
                      onChange={(e) => phanCong(e.target.value)}
                      className="w-full px-4 py-2 border rounded-lg bg-white outline-none focus:ring-2 focus:ring-vnpt-blue"
                    >
                      <option value="" disabled>-- Chọn nhân viên --</option>
                      {layDanhSachNhanVien()
                        .filter((n) => !n.biKhoa || n.taiKhoan === selectedYC.phanCong?.taiKhoan)
                        .map((n) => (
                          <option key={n.taiKhoan} value={n.taiKhoan} disabled={n.biKhoa}>
                            {n.hoTen}{n.biKhoa ? ' (đã khóa)' : ''}
                          </option>
                        ))}
                    </select>
                  </div>
                ) : (
                  <div className="bg-gray-100 p-3 rounded-lg text-center text-gray-500 font-bold">
                    Yêu cầu đã kết thúc. Người xử lý: {selectedYC.phanCong?.hoTen || 'Không ghi nhận'}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

    </AdminLayout>
  );
}
