import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminLayout from '../../components/AdminLayout';
import { danhSachGoiCuoc } from '../../data/goiCuocData';
import Toast from '../../components/Toast'; 

const FORM_TRONG = { id: '', tenGoi: '', gia: '', tocDo: '', data: '', loaiKhach: 'CA_NHAN' };

export default function QuanLyGoiCuocPage() {
  const [goiCuoc, setGoiCuoc] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [toast, setToast] = useState(null); 
  
  const [formData, setFormData] = useState(FORM_TRONG); // gia lưu dạng chuỗi có dấu chấm
  const [idDangSua, setIdDangSua] = useState(null); // null = đang thêm mới
  
  const navigate = useNavigate();

  useEffect(() => {
    if (!localStorage.getItem('adminToken')) navigate('/admin/login');
    
    const savedData = JSON.parse(localStorage.getItem('danhSachGoiCuoc'));
    setGoiCuoc(savedData || danhSachGoiCuoc);
  }, [navigate]);

  // Hàm xử lý khi gõ giá tiền (Tự động thêm dấu chấm)
  const handleGiaChange = (e) => {
    // 1. Xóa tất cả các ký tự không phải là số
    let rawValue = e.target.value.replace(/\D/g, '');
    
    // 2. Thêm dấu chấm sau mỗi 3 chữ số
    let formattedValue = rawValue.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    
    // 3. Cập nhật state
    setFormData({ ...formData, gia: formattedValue });
  };

  const dongForm = () => {
    setIsModalOpen(false);
    setIdDangSua(null);
    setFormData(FORM_TRONG);
  };

  const moSua = (goi) => {
    setIdDangSua(goi.id);
    setFormData({ ...goi, id: String(goi.id), gia: goi.gia.toLocaleString('vi-VN') });
    setIsModalOpen(true);
  };

  const luuDanhSach = (ds) => {
    setGoiCuoc(ds);
    localStorage.setItem('danhSachGoiCuoc', JSON.stringify(ds));
  };

  // Dùng chung cho thêm mới và sửa
  const handleLuu = (e) => {
    e.preventDefault();
    const dangSua = idDangSua !== null;
    const id = formData.id.trim();
    const tenGoi = formData.tenGoi.trim();
    const tocDo = formData.tocDo.trim();
    const data = formData.data.trim();
    const baoLoi = (message) => setToast({ message, type: 'error' });

    if (!id || !tenGoi || !tocDo || !data) return baoLoi('Vui lòng nhập đầy đủ thông tin!');

    // Bỏ qua chính gói đang sửa khi kiểm tra trùng
    const goiKhac = goiCuoc.filter((g) => !dangSua || g.id !== idDangSua);
    if (!dangSua && goiKhac.some((g) => String(g.id).toLowerCase() === id.toLowerCase())) {
      return baoLoi('Mã gói cước (ID) này đã tồn tại! Vui lòng chọn mã khác.');
    }
    if (goiKhac.some((g) => g.tenGoi.trim().toLowerCase() === tenGoi.toLowerCase())) {
      return baoLoi('Tên gói cước này đã tồn tại!');
    }

    // Khi lưu, xóa dấu chấm để lưu dạng số
    const gia = parseInt(formData.gia.replace(/\./g, ''), 10);
    if (isNaN(gia) || gia <= 0) return baoLoi('Vui lòng nhập giá tiền hợp lệ!');

    const thongTin = { tenGoi, gia, tocDo, data, loaiKhach: formData.loaiKhach };
    luuDanhSach(
      dangSua
        ? goiCuoc.map((g) => (g.id === idDangSua ? { ...g, ...thongTin } : g))
        : [...goiCuoc, { id, ...thongTin }]
    );
    dongForm();
    setToast({ message: dangSua ? 'Cập nhật gói cước thành công!' : 'Thêm gói cước thành công!', type: 'success' });
  };

  const handleXoa = (id) => {
    if (goiCuoc.length <= 1) {
      return setToast({ message: 'Phải giữ lại ít nhất 1 gói cước!', type: 'error' });
    }
    if (window.confirm("Bạn có chắc chắn muốn xóa gói cước này?")) {
      luuDanhSach(goiCuoc.filter(g => g.id !== id));
      setToast({ message: 'Đã xóa gói cước!', type: 'success' });
    }
  };

  return (
    <AdminLayout>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Quản Lý Gói Cước</h1>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-vnpt-blue text-white px-6 py-2 rounded-xl font-bold hover:bg-vnpt-darkBlue transition-colors shadow-md"
        >
          + Thêm Gói Mới
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-soft overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 text-gray-500 text-sm">
              <th className="p-4 font-semibold">Mã Gói (ID)</th>
              <th className="p-4 font-semibold">Tên Gói</th>
              <th className="p-4 font-semibold">Giá (VNĐ)</th>
              <th className="p-4 font-semibold">Tốc độ</th>
              <th className="p-4 font-semibold">Data</th>
              <th className="p-4 font-semibold">Loại khách</th>
              <th className="p-4 font-semibold text-center">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {goiCuoc.map((goi) => (
              <tr key={goi.id} className="border-t border-gray-100 hover:bg-gray-50">
                <td className="p-4 font-bold text-vnpt-blue">{goi.id}</td>
                <td className="p-4 font-medium text-gray-800">{goi.tenGoi}</td>
                {/* Hiển thị giá có dấu chấm */}
                <td className="p-4 font-semibold text-vnpt-orange">{goi.gia.toLocaleString('vi-VN')}đ</td>
                <td className="p-4">{goi.tocDo}</td>
                <td className="p-4">{goi.data}</td>
                <td className="p-4">
                  <span className="px-3 py-1 bg-gray-100 rounded-full text-xs font-bold text-gray-600">
                    {goi.loaiKhach === 'CA_NHAN' ? 'Cá nhân' : 'Tổ chức'}
                  </span>
                </td>
                <td className="p-4 text-center">
                  <button onClick={() => moSua(goi)} className="text-vnpt-blue font-bold hover:underline mr-4">Sửa</button>
                  <button onClick={() => handleXoa(goi.id)} className="text-red-500 font-bold hover:underline">Xóa</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* MODAL THÊM GÓI CƯỚC */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">{idDangSua === null ? 'Thêm Gói Cước Mới' : 'Sửa Gói Cước'}</h2>
            
            <form onSubmit={handleLuu} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Mã gói cước (ID) *</label>
                <input 
                  required 
                  type="text" 
                  readOnly={idDangSua !== null}
                  placeholder="VD: 5G_01, COMBO_02..." 
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-vnpt-blue outline-none font-bold text-vnpt-blue read-only:bg-gray-100" 
                  value={formData.id} 
                  onChange={e => setFormData({...formData, id: e.target.value})} 
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Tên gói *</label>
                <input required type="text" className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-vnpt-blue outline-none" 
                  value={formData.tenGoi} onChange={e => setFormData({...formData, tenGoi: e.target.value})} />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Giá (VNĐ) *</label>
                {/* Đổi type="number" thành type="text" để nhận dấu chấm */}
                <input 
                  required 
                  type="text" 
                  placeholder="VD: 200.000"
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-vnpt-blue outline-none font-semibold" 
                  value={formData.gia} 
                  onChange={handleGiaChange} 
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Tốc độ *</label>
                  <input required type="text" placeholder="VD: 500 Mbps" className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-vnpt-blue outline-none" 
                    value={formData.tocDo} onChange={e => setFormData({...formData, tocDo: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Data *</label>
                  <input required type="text" placeholder="VD: Không giới hạn" className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-vnpt-blue outline-none" 
                    value={formData.data} onChange={e => setFormData({...formData, data: e.target.value})} />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Loại khách hàng</label>
                <select className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-vnpt-blue outline-none"
                  value={formData.loaiKhach} onChange={e => setFormData({...formData, loaiKhach: e.target.value})}>
                  <option value="CA_NHAN">Cá nhân</option>
                  <option value="TO_CHUC">Tổ chức</option>
                </select>
              </div>
              
              <div className="flex gap-4 pt-4">
                <button type="button" onClick={dongForm} className="flex-1 py-3 bg-gray-100 text-gray-600 rounded-xl font-bold hover:bg-gray-200">Hủy</button>
                <button type="submit" className="flex-1 py-3 bg-vnpt-blue text-white rounded-xl font-bold hover:bg-vnpt-darkBlue">Lưu Gói</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}