import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminLayout from '../../components/AdminLayout';

export default function QuanLyYeuCauPage() {
  const [danhSach, setDanhSach] = useState([]);
  const [filterTrangThai, setFilterTrangThai] = useState('ALL');
  const [selectedYC, setSelectedYC] = useState(null); // Chứa YC đang xem chi tiết
  const [ghiChu, setGhiChu] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    if (!localStorage.getItem('adminToken')) navigate('/admin/login');
    loadData();
  }, [navigate]);

  const loadData = () => {
    const data = JSON.parse(localStorage.getItem('danhSachYeuCau')) || [];
    setDanhSach(data);
  };

  const capNhatTrangThai = (id, trangThaiMoi, noiDungGhiChu = '') => {
    let data = JSON.parse(localStorage.getItem('danhSachYeuCau')) || [];
    const index = data.findIndex(yc => yc.id === id);
    
    if (index !== -1) {
      data[index].trangThai = trangThaiMoi;
      if (noiDungGhiChu) data[index].ghiChuNhanVien = noiDungGhiChu;
      
      // Thêm vào lịch sử xử lý
      if (!data[index].lichSu) data[index].lichSu = [];
      data[index].lichSu.push({
        thoiGian: new Date().toLocaleString('vi-VN'),
        hanhDong: trangThaiMoi,
        ghiChu: noiDungGhiChu,
        nhanVien: 'Admin'
      });

      localStorage.setItem('danhSachYeuCau', JSON.stringify(data));
      loadData();
      setSelectedYC(null); // Đóng modal
      setGhiChu('');
      alert('Cập nhật trạng thái thành công!');
    }
  };

  const getTrangThaiInfo = (tt) => {
    switch (tt) {
      case 'CHO_XU_LY': return { text: 'Chờ xử lý', color: 'bg-yellow-100 text-yellow-800' };
      case 'DA_LIEN_HE': return { text: 'Đã liên hệ', color: 'bg-blue-100 text-blue-800' };
      case 'DA_DUYET': return { text: 'Đã duyệt', color: 'bg-green-100 text-green-800' };
      case 'TU_CHOI': return { text: 'Từ chối', color: 'bg-red-100 text-red-800' };
      default: return { text: tt, color: 'bg-gray-100 text-gray-800' };
    }
  };

  const filteredData = filterTrangThai === 'ALL' ? danhSach : danhSach.filter(yc => yc.trangThai === filterTrangThai);

  return (
    <AdminLayout>
      <h1 className="text-3xl font-bold text-gray-800 mb-8">Quản Lý Yêu Cầu</h1>
      
      {/* Bộ lọc */}
      <div className="bg-white p-4 rounded-2xl shadow-sm mb-6 flex gap-4">
        <select 
          className="px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-vnpt-blue"
          value={filterTrangThai}
          onChange={(e) => setFilterTrangThai(e.target.value)}
        >
          <option value="ALL">Tất cả trạng thái</option>
          <option value="CHO_XU_LY">Chờ xử lý</option>
          <option value="DA_LIEN_HE">Đã liên hệ</option>
          <option value="DA_DUYET">Đã duyệt</option>
          <option value="TU_CHOI">Từ chối</option>
        </select>
      </div>

      {/* Bảng dữ liệu */}
      <div className="bg-white rounded-2xl shadow-soft overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 text-gray-500 text-sm">
              <th className="p-4 font-semibold">Mã YC</th>
              <th className="p-4 font-semibold">Khách hàng</th>
              <th className="p-4 font-semibold">SĐT</th>
              <th className="p-4 font-semibold">Gói cước</th>
              <th className="p-4 font-semibold">Trạng thái</th>
              <th className="p-4 font-semibold text-center">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {filteredData.length === 0 ? (
              <tr><td colSpan="6" className="text-center p-8 text-gray-400">Không có dữ liệu</td></tr>
            ) : (
              filteredData.map((yc) => {
                const info = getTrangThaiInfo(yc.trangThai);
                return (
                  <tr key={yc.id} className="border-t border-gray-100 hover:bg-gray-50">
                    <td className="p-4 font-bold text-vnpt-blue">{yc.maYeuCau}</td>
                    <td className="p-4 font-medium">{yc.hoTen}</td>
                    <td className="p-4">{yc.sdt}</td>
                    <td className="p-4">{yc.tenGoi}</td>
                    <td className="p-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${info.color}`}>
                        {info.text}
                      </span>
                    </td>
                    <td className="p-4 text-center space-x-2">
                      <button onClick={() => setSelectedYC(yc)} className="bg-gray-200 text-gray-700 px-3 py-1 rounded text-sm font-semibold hover:bg-gray-300">Chi tiết</button>
                      
                      {/* Nút thao tác nhanh dựa trên trạng thái */}
                      {yc.trangThai === 'CHO_XU_LY' && (
                        <button onClick={() => capNhatTrangThai(yc.id, 'DA_LIEN_HE')} className="bg-blue-500 text-white px-3 py-1 rounded text-sm hover:bg-blue-600">Gọi</button>
                      )}
                      {yc.trangThai === 'DA_LIEN_HE' && (
                        <button onClick={() => setSelectedYC(yc)} className="bg-green-500 text-white px-3 py-1 rounded text-sm hover:bg-green-600">Duyệt</button>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* MODAL CHI TIẾT YÊU CẦU */}
      {selectedYC && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-3xl p-8 w-full max-w-2xl shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6 border-b pb-4">
              <h2 className="text-2xl font-bold text-gray-800">Chi tiết Yêu cầu: <span className="text-vnpt-blue">{selectedYC.maYeuCau}</span></h2>
              <button onClick={() => setSelectedYC(null)} className="text-gray-400 hover:text-red-500 text-2xl font-bold">&times;</button>
            </div>

            <div className="grid grid-cols-2 gap-6 mb-6">
              <div>
                <p className="text-sm text-gray-500">Họ tên</p>
                <p className="font-semibold text-lg">{selectedYC.hoTen}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Số điện thoại</p>
                <p className="font-semibold text-lg text-vnpt-blue">{selectedYC.sdt}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Số CCCD</p>
                <p className="font-semibold">{selectedYC.cccd || 'Chưa cung cấp'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Gói cước</p>
                <p className="font-semibold text-vnpt-orange">{selectedYC.tenGoi}</p>
              </div>
              <div className="col-span-2">
                <p className="text-sm text-gray-500">Địa chỉ lắp đặt</p>
                <p className="font-semibold">{selectedYC.diaChi}</p>
              </div>
            </div>

            {/* Lịch sử xử lý */}
            <div className="mb-6 bg-gray-50 p-4 rounded-xl">
              <h3 className="font-bold text-gray-700 mb-3 border-b pb-2">Nhật ký xử lý (Lịch sử)</h3>
              {selectedYC.lichSu && selectedYC.lichSu.length > 0 ? (
                <ul className="space-y-3">
                  {selectedYC.lichSu.map((ls, idx) => (
                    <li key={idx} className="text-sm flex gap-3">
                      <span className="text-gray-400 min-w-[120px]">{ls.thoiGian}</span>
                      <span className="font-semibold text-vnpt-blue">{ls.hanhDong}</span>
                      <span className="text-gray-600">- {ls.ghiChu || 'Không có ghi chú'}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-gray-400 italic">Chưa có lịch sử xử lý.</p>
              )}
            </div>

            {/* Khu vực thao tác của nhân viên */}
            {selectedYC.trangThai !== 'DA_DUYET' && selectedYC.trangThai !== 'TU_CHOI' && (
              <div className="border-t pt-6">
                <label className="block text-sm font-bold text-gray-700 mb-2">Ghi chú xử lý (Bắt buộc nếu từ chối)</label>
                <textarea 
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-vnpt-blue outline-none mb-4"
                  rows="3"
                  placeholder="Nhập nội dung ghi chú..."
                  value={ghiChu}
                  onChange={(e) => setGhiChu(e.target.value)}
                ></textarea>
                <div className="flex gap-4">
                  <button 
                    onClick={() => {
                      if(!ghiChu) return alert('Vui lòng nhập lý do từ chối!');
                      capNhatTrangThai(selectedYC.id, 'TU_CHOI', ghiChu);
                    }} 
                    className="flex-1 py-3 bg-red-100 text-red-600 rounded-xl font-bold hover:bg-red-200"
                  >
                    Từ chối
                  </button>
                  <button 
                    onClick={() => capNhatTrangThai(selectedYC.id, 'DA_DUYET', ghiChu || 'Đã xác thực thông tin và duyệt')} 
                    className="flex-1 py-3 bg-green-500 text-white rounded-xl font-bold hover:bg-green-600"
                  >
                    Duyệt Yêu Cầu
                  </button>
                </div>
              </div>
            )}

          </div>
        </div>
      )}
    </AdminLayout>
  );
}