import { useEffect, useState } from 'react';
import AdminLayout from '../../components/AdminLayout';
import Toast from '../../components/Toast';
import { layDanhSachNhanVien, themNhanVien, suaNhanVien, datKhoaNhanVien } from '../../utils/auth';
import { docYeuCau, theoDoiYeuCau, daKetThuc } from '../../utils/yeuCau';

const FORM_TRONG = { taiKhoan: '', hoTen: '', matKhau: '' };
const LOP_O = 'w-full px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-vnpt-blue read-only:bg-gray-100';

const layDuLieu = () => {
  const yeuCau = docYeuCau();
  return layDanhSachNhanVien().map((nv) => ({
    ...nv,
    dangXuLy: yeuCau.filter((y) => y.phanCong?.taiKhoan === nv.taiKhoan && !daKetThuc(y.trangThai)).length,
  }));
};

export default function QuanLyNhanVienPage() {
  const [danhSach, setDanhSach] = useState(layDuLieu);
  const [form, setForm] = useState(null); // null = đóng cửa sổ
  const [dangSua, setDangSua] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => theoDoiYeuCau(() => setDanhSach(layDuLieu())), []);

  const ketQua = (loi, thanhCong) => {
    setDanhSach(layDuLieu());
    setToast(loi ? { message: loi, type: 'error' } : { message: thanhCong, type: 'success' });
  };

  const moThem = () => { setDangSua(false); setForm(FORM_TRONG); };
  const moSua = (nv) => { setDangSua(true); setForm({ taiKhoan: nv.taiKhoan, hoTen: nv.hoTen, matKhau: '' }); };

  const luu = (e) => {
    e.preventDefault();
    const loi = dangSua ? suaNhanVien(form.taiKhoan, form) : themNhanVien(form);
    if (!loi) setForm(null);
    ketQua(loi, dangSua ? 'Đã cập nhật nhân viên!' : 'Đã thêm nhân viên!');
  };

  const doiKhoa = (nv) => {
    const canhBao = !nv.biKhoa && nv.dangXuLy > 0
      ? `\nNhân viên đang có ${nv.dangXuLy} đơn chưa kết thúc. Sau khi khóa, hãy phân công lại các đơn này.`
      : '';
    if (!window.confirm(`${nv.biKhoa ? 'Mở khóa' : 'Khóa'} tài khoản ${nv.taiKhoan}?${canhBao}`)) return;
    ketQua(datKhoaNhanVien(nv.taiKhoan, !nv.biKhoa), nv.biKhoa ? 'Đã mở khóa!' : 'Đã khóa tài khoản!');
  };

  const o = (ten, nhan, props) => (
    <label className="block">
      <span className="block text-sm font-bold text-gray-700 mb-1">{nhan}</span>
      <input className={LOP_O} value={form[ten]} onChange={(e) => setForm({ ...form, [ten]: e.target.value })} {...props} />
    </label>
  );

  return (
    <AdminLayout>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Quản Lý Nhân Viên</h1>
        <button onClick={moThem} className="bg-vnpt-blue text-white px-6 py-2 rounded-xl font-bold">+ Thêm nhân viên</button>
      </div>

      <div className="bg-white rounded-2xl shadow-soft overflow-x-auto">
        <table className="w-full text-left">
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
