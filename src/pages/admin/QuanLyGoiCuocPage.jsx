import { API_URL } from '../../utils/api';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminLayout from '../../components/AdminLayout';
import Toast from '../../components/Toast'; 

const FORM_TRONG = { id: '', tenGoi: '', gia: '', tocDo: '', data: '', loaiKhach: 'CA_NHAN' };

export default function QuanLyGoiCuocPage() {
  const [goiCuoc, setGoiCuoc] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [toast, setToast] = useState(null); 
  const [loading, setLoading] = useState(true);
  
  const [formData, setFormData] = useState(FORM_TRONG); 
  const [idDangSua, setIdDangSua] = useState(null); 
  
  const navigate = useNavigate();

  const fetchGoiCuoc = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return navigate('/admin/login');
      
      const res = await fetch(`${API_URL}/packages/all`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Lỗi tải dữ liệu');
      
      const data = await res.json();
      const mappedData = data.map(item => ({
        id: item.id,
        tenGoi: item.name,
        gia: item.price,
        tocDo: item.speed,
        data: item.data_limit,
        loaiKhach: item.customer_type,
        status: item.status
      }));
      setGoiCuoc(mappedData);
    } catch (error) {
      setToast({ message: 'Không thể tải danh sách gói cước', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGoiCuoc();
  }, [navigate]);

  const handleGiaChange = (e) => {
    let rawValue = e.target.value.replace(/\D/g, '');
    let formattedValue = rawValue.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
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

  const handleLuu = async (e) => {
    e.preventDefault();
    const dangSua = idDangSua !== null;
    const id = formData.id.trim();
    const tenGoi = formData.tenGoi.trim();
    const tocDo = formData.tocDo.trim();
    const data = formData.data.trim();
    const baoLoi = (message) => setToast({ message, type: 'error' });

    if (!id || !tenGoi || !tocDo || !data) return baoLoi('Vui lòng nhập đầy đủ thông tin!');
    
    const gia = parseInt(formData.gia.replace(/\./g, ''), 10);
    if (isNaN(gia) || gia <= 0) return baoLoi('Vui lòng nhập giá tiền hợp lệ!');

    const payload = {
      id: id,
      name: tenGoi,
      price: gia,
      speed: tocDo,
      data_limit: data,
      customer_type: formData.loaiKhach
    };

    try {
      const token = localStorage.getItem('token');
      const url = dangSua 
        ? `${API_URL}/packages/${idDangSua}` 
        : `${API_URL}/packages`;
      
      const res = await fetch(url, {
        method: dangSua ? 'PUT' : 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify(payload)
      });

      const dataRes = await res.json();
      if (!res.ok) return baoLoi(dataRes.message || 'Có lỗi xảy ra');

      await fetchGoiCuoc();
      dongForm();
      setToast({ message: dangSua ? 'Cập nhật thành công!' : 'Thêm thành công!', type: 'success' });
    } catch (error) {
      baoLoi('Lỗi kết nối máy chủ');
    }
  };

  const handleXoa = async (id) => {
    if (goiCuoc.length <= 1) {
      return setToast({ message: 'Phải giữ lại ít nhất 1 gói cước!', type: 'error' });
    }
    if (window.confirm("Bạn có chắc chắn muốn xóa gói cước này?")) {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch(`${API_URL}/packages/${id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` }
        });
        
        if (!res.ok) throw new Error();
        
        await fetchGoiCuoc();
        setToast({ message: 'Đã xóa gói cước!', type: 'success' });
      } catch (error) {
        setToast({ message: 'Lỗi khi xóa gói cước', type: 'error' });
      }
    }
  };

  if (loading) return <AdminLayout><div className="p-8 text-center">Đang tải dữ liệu...</div></AdminLayout>;

  return (
    <AdminLayout>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div className="flex flex-wrap gap-2 justify-between items-center mb-4 md:mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-800">Quản Lý Gói Cước</h1>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-vnpt-blue text-white px-4 md:px-6 py-2 rounded-xl font-bold hover:bg-vnpt-darkBlue transition-colors shadow-md"
        >
          + Thêm Gói Mới
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-soft overflow-hidden">
        {/* Điện thoại: danh sách dạng thẻ */}
        <ul className="md:hidden divide-y divide-gray-100">
          {goiCuoc.map((goi) => (
            <li key={goi.id} className="p-4">
              <div className="flex justify-between items-start gap-2">
                <div className="min-w-0">
                  <p className="font-bold text-gray-800">{goi.tenGoi} <span className="text-xs text-gray-400 font-normal">#{goi.id}</span></p>
                  <p className="font-semibold text-vnpt-orange">{goi.gia.toLocaleString('vi-VN')}đ<span className="text-xs text-gray-400 font-normal">/tháng</span></p>
                </div>
                <span className="px-2 py-1 bg-gray-100 rounded-full text-xs font-bold text-gray-600 whitespace-nowrap">{goi.loaiKhach === 'CA_NHAN' ? 'Cá nhân' : 'Tổ chức'}</span>
              </div>
              <p className="text-sm text-gray-600 mt-1">⚡ {goi.tocDo} · 💾 {goi.data}</p>
              <div className="flex gap-2 mt-3">
                <button onClick={() => moSua(goi)} className="flex-1 h-9 rounded-xl bg-blue-50 text-vnpt-blue text-sm font-bold">Sửa</button>
                <button onClick={() => handleXoa(goi.id)} className="flex-1 h-9 rounded-xl bg-red-50 text-red-600 text-sm font-bold">Xóa</button>
              </div>
            </li>
          ))}
        </ul>
        <table className="hidden md:table w-full text-left border-collapse">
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

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-6 md:p-8 w-full max-w-md shadow-2xl max-h-[90vh] overflow-y-auto">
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