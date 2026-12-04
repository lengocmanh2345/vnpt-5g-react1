import { API_URL } from '../../utils/api';
import { useEffect, useState } from 'react';
import AdminLayout from '../../components/AdminLayout';
import Toast from '../../components/Toast';
import { layDanhSachNhanVien, themNhanVien, suaNhanVien, datKhoaNhanVien } from '../../utils/auth';

const FORM_TRONG = { taiKhoan: '', hoTen: '', matKhau: '' };
const LOP_O = 'w-full px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-vnpt-blue read-only:bg-gray-100';

// Hàm lấy dữ liệu từ API
const fetchData = async () => {
  try {
    const token = localStorage.getItem('token');
    if (!token) return [];

    // Gọi song song API lấy nhân viên và API lấy yêu cầu
    const [resNV, resYC] = await Promise.all([
      fetch(`${API_URL}/users?role=staff`, {
        headers: { Authorization: `Bearer ${token}` }
      }),
      fetch(`${API_URL}/requests`, {
        headers: { Authorization: `Bearer ${token}` }
      })
    ]);

    if (!resNV.ok || !resYC.ok) throw new Error('Lỗi tải dữ liệu');

    const dsNV = await resNV.json();
    const dsYC = await resYC.json();

    // Đếm số đơn đang xử lý cho từng nhân viên
    return dsNV.map((nv) => {
      const soDon = dsYC.filter(y => 
        y.staff_username === nv.taiKhoan && 
        !['completed', 'cancelled'].includes(y.status)
      ).length;

      return {
        ...nv,
        dangXuLy: soDon
      };
    });
  } catch (error) {
    console.error(error);
    return [];
  }
};

export default function QuanLyNhanVienPage() {
  const [danhSach, setDanhSach] = useState([]);
  const [form, setForm] = useState(null); 
  const [dangSua, setDangSua] = useState(false);
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(true);

  // Hàm load lại dữ liệu
  const loadData = async () => {
    const data = await fetchData();
    setDanhSach(data);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const ketQua = async (loi, thanhCong) => {
    await loadData(); // Load lại danh sách sau khi thêm/sửa/khóa
    setToast(loi ? { message: loi, type: 'error' } : { message: thanhCong, type: 'success' });
  };

  const moThem = () => { setDangSua(false); setForm(FORM_TRONG); };
  const moSua = (nv) => { setDangSua(true); setForm({ taiKhoan: nv.taiKhoan, hoTen: nv.hoTen, matKhau: '' }); };

  const luu = async (e) => {
    e.preventDefault();
    // Gọi API thêm/sửa (các hàm này đã được viết async trong auth.js)
    const loi = dangSua 
      ? await suaNhanVien(form.taiKhoan, form) 
      : await themNhanVien(form);
      
    if (!loi) setForm(null);
    ketQua(loi, dangSua ? 'Đã cập nhật nhân viên!' : 'Đã thêm nhân viên!');
  };

  const doiKhoa = async (nv) => {
    const canhBao = !nv.biKhoa && nv.dangXuLy > 0
      ? `\nNhân viên đang có ${nv.dangXuLy} đơn chưa kết thúc. Sau khi khóa, hãy phân công lại các đơn này.`
      : '';
    if (!window.confirm(`${nv.biKhoa ? 'Mở khóa' : 'Khóa'} tài khoản ${nv.taiKhoan}?${canhBao}`)) return;
    
    const loi = await datKhoaNhanVien(nv.taiKhoan, !nv.biKhoa);
    ketQua(loi, nv.biKhoa ? 'Đã mở khóa!' : 'Đã khóa tài khoản!');
  };

  const o = (ten, nhan, props) => (
    <label className="block">
      <span className="block text-sm font-bold text-gray-700 mb-1">{nhan}</span>
      <input className={LOP_O} value={form[ten]} onChange={(e) => setForm({ ...form, [ten]: e.target.value })} {...props} />
    </label>
  );

  if (loading) return <AdminLayout><div className="p-8 text-center">Đang tải dữ liệu...</div></AdminLayout>;

  return (
    <AdminLayout>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div className="flex flex-wrap gap-2 justify-between items-center mb-4 md:mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-800">Quản Lý Nhân Viên</h1>
        <button onClick={moThem} className="bg-vnpt-blue text-white px-4 md:px-6 py-2 rounded-xl font-bold">+ Thêm nhân viên</button>
      </div>

      <div className="bg-white rounded-2xl shadow-soft overflow-x-auto">
        {/* Điện thoại: danh sách dạng thẻ */}
        <ul className="md:hidden divide-y divide-gray-100">
          {danhSach.map((nv) => (
            <li key={nv.taiKhoan} className="p-4">
              <div className="flex justify-between items-center gap-2">
                <div className="min-w-0">
                  <p className="font-bold text-gray-800 truncate">{nv.hoTen}</p>
                  <p className="text-sm text-vnpt-blue font-semibold">{nv.taiKhoan}</p>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-bold ${nv.biKhoa ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-800'}`}>{nv.biKhoa ? 'Đã khóa' : 'Hoạt động'}</span>
              </div>
              <p className="text-sm text-gray-600 mt-1">Đang xử lý: <strong>{nv.dangXuLy}</strong> đơn
                {nv.biKhoa && nv.dangXuLy > 0 && <span className="ml-2 text-xs font-bold text-red-500">Cần phân công lại</span>}</p>
              <div className="flex gap-2 mt-3">
                <button onClick={() => moSua(nv)} className="flex-1 h-9 rounded-xl bg-blue-50 text-vnpt-blue text-sm font-bold">Sửa</button>
                <button onClick={() => doiKhoa(nv)} className={`flex-1 h-9 rounded-xl text-sm font-bold ${nv.biKhoa ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-600'}`}>{nv.biKhoa ? 'Mở khóa' : 'Khóa'}</button>
              </div>
            </li>
          ))}
        </ul>
        <table className="hidden md:table w-full text-left">
          <thead>
            <tr className="bg-gray-50 text-gray-500 text-sm">
              {['Tài khoản', 'Họ tên', 'Đơn đang xử lý', 'Trạng thái', 'Thao tác'].map((c) => <th key={c} className="p-4">{c}</th>)}
            </tr>
          </thead>
          <tbody>
            {danhSach.map((nv) => (
              <tr key={nv.taiKhoan} className="border-t border-gray-100">
                <td className="p-4 font-bold text-vnpt-blue">{nv.taiKhoan}</td>
                <td className="p-4">{nv.hoTen}</td>
                <td className="p-4">
                  {nv.dangXuLy}
                  {nv.biKhoa && nv.dangXuLy > 0 && <span className="ml-2 text-xs font-bold text-red-500">Cần phân công lại</span>}
                </td>
                <td className="p-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${nv.biKhoa ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-800'}`}>
                    {nv.biKhoa ? 'Đã khóa' : 'Hoạt động'}
                  </span>
                </td>
                <td className="p-4 whitespace-nowrap">
                  <button onClick={() => moSua(nv)} className="text-vnpt-blue font-bold hover:underline mr-4">Sửa</button>
                  <button onClick={() => doiKhoa(nv)} className={`font-bold hover:underline ${nv.biKhoa ? 'text-green-600' : 'text-red-500'}`}>
                    {nv.biKhoa ? 'Mở khóa' : 'Khóa'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {form && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <form onSubmit={luu} className="bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl space-y-4">
            <h2 className="text-2xl font-bold text-gray-800">{dangSua ? 'Sửa nhân viên' : 'Thêm nhân viên'}</h2>
            {o('taiKhoan', 'Tài khoản', { required: true, readOnly: dangSua, placeholder: 'VD: nv03', autoComplete: 'off' })}
            {o('hoTen', 'Họ tên', { required: true })}
            {o('matKhau', dangSua ? 'Mật khẩu mới (để trống nếu không đổi)' : 'Mật khẩu (ít nhất 6 ký tự)', { type: 'password', required: !dangSua, autoComplete: 'new-password' })}
            <div className="flex gap-3">
              <button type="button" onClick={() => setForm(null)} className="flex-1 py-3 bg-gray-100 text-gray-600 rounded-xl font-bold">Hủy</button>
              <button type="submit" className="flex-1 py-3 bg-vnpt-blue text-white rounded-xl font-bold">Lưu</button>
            </div>
          </form>
        </div>
      )}
    </AdminLayout>
  );
}