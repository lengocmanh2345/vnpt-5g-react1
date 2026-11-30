import { useState } from 'react';
import { danhSachGoiCuoc } from '../data/goiCuocData';
import { taoYeuCauTuChat } from '../utils/yeuCau';
import { layNhanVien } from '../utils/auth';

const docMang = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch {
    return [];
  }
};

export default function TaoYeuCauTuChat({ sdt, onClose, onTaoXong }) {
  const khach = docMang('customers').find((c) => c.sdt === sdt);
  const daLuu = docMang('danhSachGoiCuoc');
  const dsGoi = daLuu.length ? daLuu : danhSachGoiCuoc;

  const [idGoi, setIdGoi] = useState('');
  const [daXacNhan, setDaXacNhan] = useState(false);
  const [loi, setLoi] = useState('');

  const tao = (e) => {
    e.preventDefault();
    const nhanVien = layNhanVien();
    if (!nhanVien) return setLoi('Phiên đăng nhập đã hết, hãy đăng nhập lại.');
    if (!daXacNhan) return setLoi('Vui lòng xác nhận khách đã đồng ý đăng ký.');
    const goi = dsGoi.find((g) => String(g.id) === idGoi);
    const kq = taoYeuCauTuChat(khach, goi, nhanVien);
    if (kq.loi) return setLoi(kq.loi);
    onTaoXong(kq.maYeuCau, goi.tenGoi);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <form onSubmit={tao} className="bg-white rounded-3xl p-6 w-full max-w-md shadow-2xl space-y-4">
        <h2 className="text-xl font-bold text-gray-800">Tạo yêu cầu đăng ký</h2>
        {khach ? (
          <div className="text-sm bg-blue-50 rounded-xl p-4">
            <p><strong>{khach.hoTen}</strong> • {khach.sdt}</p>
            <p>CCCD: {khach.cccd}</p>
            <p>Địa chỉ: {khach.diaChi}</p>
          </div>
        ) : (
          <p className="text-sm text-red-500">Không tìm thấy tài khoản khách hàng này.</p>
        )}

        <select required value={idGoi} onChange={(e) => { setIdGoi(e.target.value); setLoi(''); }}
          aria-label="Gói cước" className="w-full border rounded-xl p-3 bg-white">
          <option value="" disabled>-- Chọn gói cước --</option>
          {dsGoi.map((g) => (
            <option key={g.id} value={g.id}>{g.tenGoi} - {g.gia.toLocaleString('vi-VN')}đ/tháng</option>
          ))}
        </select>

        <label className="flex gap-2 items-start text-sm text-gray-700">
          <input type="checkbox" checked={daXacNhan} onChange={(e) => { setDaXacNhan(e.target.checked); setLoi(''); }} className="mt-1" />
          Khách đã đồng ý đăng ký gói này qua cuộc chat
        </label>

        {loi && <p role="alert" className="text-sm text-red-500">{loi}</p>}

        <div className="flex gap-3">
          <button type="button" onClick={onClose} className="flex-1 py-3 bg-gray-100 rounded-xl font-bold text-gray-600">Hủy</button>
          <button type="submit" disabled={!khach} className="flex-1 py-3 bg-vnpt-blue text-white rounded-xl font-bold disabled:opacity-50">Tạo yêu cầu</button>
        </div>
      </form>
    </div>
  );
}
