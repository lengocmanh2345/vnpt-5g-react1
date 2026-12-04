import { API_URL } from '../../utils/api';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminLayout from '../../components/AdminLayout';
import PhanTrang, { usePhanTrang } from '../../components/PhanTrang';
import Toast from '../../components/Toast';
import { getTrangThaiInfo } from '../../utils/yeuCau';
import { gopKhachHang } from '../../utils/khachHang';
import { NhanLoai } from '../../components/ThongTinLoai';
import BoLocNgay from '../../components/BoLocNgay';
import { trongKhoang } from '../../utils/locNgay';

const NHOM = {
  DANG_DUNG: { text: 'Đang sử dụng', color: 'bg-green-100 text-green-800' },
  DANG_DANG_KY: { text: 'Đang đăng ký', color: 'bg-yellow-100 text-yellow-800' },
  CHUA_CO_GOI: { text: 'Chưa có gói', color: 'bg-gray-100 text-gray-600' },
};

export default function QuanLyKhachHangPage() {
  const [khachHang, setKhachHang] = useState([]);
  const [tuKhoa, setTuKhoa] = useState('');
  const [locNhom, setLocNhom] = useState('ALL');
  const [sdtChon, setSdtChon] = useState(null);
  const [toast, setToast] = useState(null);
  const [ngayLoc, setNgayLoc] = useState({ tu: '', den: '' });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Hàm gọi API lấy dữ liệu
  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return navigate('/admin/login');

      // Gọi song song 2 API: Danh sách khách hàng và Danh sách yêu cầu
      const [resCus, resReq] = await Promise.all([
        fetch(`${API_URL}/users?role=customer`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        fetch(`${API_URL}/requests`, {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);

      if (!resCus.ok || !resReq.ok) throw new Error('Lỗi tải dữ liệu');

      const customersData = await resCus.json();
      const requestsData = await resReq.json();

      // API /requests đã trả đúng định dạng giao diện dùng (sdt, trangThai, tenGoi, taoLuc...)
      const mappedRequests = requestsData;

      // Map dữ liệu khách hàng
      const mappedCustomers = customersData.map(c => ({
        sdt: c.sdt, // khách hàng đăng nhập bằng SĐT
        hoTen: c.hoTen,
        diaChi: c.diaChi || '',
        cccd: c.cccd || ''
      }));

      // Gộp dữ liệu (Gọi hàm từ file khachHang.js)
      const result = gopKhachHang(mappedCustomers, mappedRequests);
      setKhachHang(result);
    } catch (error) {
      console.error(error);
      setToast({ message: 'Không thể tải danh sách khách hàng', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [navigate]);

  const tim = tuKhoa.trim().toLowerCase();
  const hienThi = khachHang.filter((kh) =>
    (locNhom === 'ALL' || kh.nhom === locNhom) &&
    ((!ngayLoc.tu && !ngayLoc.den) || kh.yeuCau.some((y) => trongKhoang(y, ngayLoc.tu, ngayLoc.den))) &&
    (!tim || [kh.hoTen, kh.sdt, kh.diaChi].some((v) => String(v || '').toLowerCase().includes(tim)))
  );
  const phanTrang = usePhanTrang(hienThi, 10);
  
  const chiTiet = khachHang.find((kh) => kh.sdt === sdtChon);

  const handleCopyPhone = async (sdt) => {
    try {
      await navigator.clipboard.writeText(sdt);
      setToast({ message: `Đã sao chép SĐT: ${sdt}`, type: 'success' });
    } catch {
      setToast({ message: 'Không sao chép được SĐT!', type: 'error' });
    }
  };

  if (loading) return <AdminLayout><div className="p-8 text-center">Đang tải dữ liệu...</div></AdminLayout>;

  return (
    <AdminLayout>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div className="flex flex-wrap gap-2 justify-between items-center mb-4 md:mb-6">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-800">Quản Lý Khách Hàng</h1>
        <span className="bg-blue-100 text-vnpt-blue font-bold px-3 md:px-4 py-1.5 md:py-2 rounded-xl text-sm md:text-base">
          Hiển thị: {hienThi.length}/{khachHang.length} khách hàng
        </span>
      </div>

      <div className="flex flex-wrap gap-3 mb-3">
        <input type="search" value={tuKhoa} onChange={(e) => setTuKhoa(e.target.value)}
          placeholder="Tìm tên, SĐT, địa chỉ..." aria-label="Tìm khách hàng"
          className="px-4 py-2 border rounded-lg bg-white w-full md:w-72 outline-none focus:ring-2 focus:ring-vnpt-blue" />
        <select value={locNhom} onChange={(e) => setLocNhom(e.target.value)} aria-label="Lọc khách hàng"
          className="px-4 py-2 border rounded-lg bg-white outline-none focus:ring-2 focus:ring-vnpt-blue">
          <option value="ALL">Tất cả khách hàng</option>
          {Object.entries(NHOM).map(([ma, n]) => <option key={ma} value={ma}>{n.text}</option>)}
        </select>
      </div>

      <div className="mb-4">
        <BoLocNgay nhan="Ngày gửi yêu cầu:" tu={ngayLoc.tu} den={ngayLoc.den} onChange={setNgayLoc} />
        {(ngayLoc.tu || ngayLoc.den) && (
          <p className="text-xs text-gray-500 mt-2">Chỉ hiện khách có yêu cầu gửi trong khoảng ngày này; khách chưa gửi yêu cầu nào sẽ được ẩn.</p>
        )}
      </div>

      <div className="bg-white rounded-2xl shadow-soft overflow-x-auto">
        {/* Điện thoại: danh sách dạng thẻ */}
        <ul className="md:hidden divide-y divide-gray-100">
          {hienThi.length === 0 && <li className="text-center p-8 text-gray-400">Không tìm thấy khách hàng.</li>}
          {phanTrang.dsTrang.map((kh) => (
            <li key={kh.sdt} className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 shrink-0 rounded-full bg-blue-50 text-vnpt-blue flex items-center justify-center font-bold">{(kh.hoTen || '?').charAt(0)}</div>
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-gray-800 truncate">{kh.hoTen}</p>
                  <a href={`tel:${kh.sdt}`} className="text-sm font-semibold text-vnpt-blue">{kh.sdt}</a>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-bold whitespace-nowrap ${NHOM[kh.nhom].color}`}>{NHOM[kh.nhom].text}</span>
              </div>
              <p className="text-sm text-gray-600 mt-2">📶 {kh.goiDangDung.join(', ') || <span className="text-gray-400">Chưa có gói</span>}</p>
              {kh.diaChi && <p className="text-xs text-gray-500 mt-1 truncate">📍 {kh.diaChi}</p>}
              <div className="flex gap-2 mt-3">
                <button onClick={() => setSdtChon(kh.sdt)} className="flex-1 h-9 rounded-full bg-vnpt-blue text-white text-xs font-bold">Chi tiết</button>
                <a href={`tel:${kh.sdt}`} title="Gọi điện" className="w-9 h-9 rounded-full bg-green-50 text-green-600 flex items-center justify-center">📞</a>
                <a href={`https://zalo.me/${kh.sdt}`} target="_blank" rel="noreferrer" title="Nhắn Zalo" className="w-9 h-9 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-xs">Zalo</a>
              </div>
            </li>
          ))}
        </ul>
        <table className="hidden md:table w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 text-gray-500 text-sm">
              <th className="p-4 font-semibold">Khách hàng</th>
              <th className="p-4 font-semibold">Số điện thoại</th>
              <th className="p-4 font-semibold">Gói cước đang dùng</th>
              <th className="p-4 font-semibold">Địa chỉ</th>
              <th className="p-4 font-semibold text-center">Trạng thái</th>
              <th className="p-4 font-semibold text-center">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {hienThi.length === 0 ? (
              <tr><td colSpan="6" className="text-center p-8 text-gray-400">Không tìm thấy khách hàng.</td></tr>
            ) : (
              phanTrang.dsTrang.map((kh) => (
                <tr key={kh.sdt} className="border-t border-gray-100 hover:bg-gray-50 transition-colors">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-blue-50 text-vnpt-blue flex items-center justify-center font-bold">
                        {(kh.hoTen || '?').charAt(0)}
                      </div>
                      <span className="font-bold text-gray-800">{kh.hoTen}</span>
                    </div>
                  </td>
                  <td className="p-4 font-semibold text-vnpt-blue">{kh.sdt}</td>
                  <td className="p-4">{kh.goiDangDung.join(', ') || <span className="text-gray-400">Chưa có</span>}</td>
                  <td className="p-4 text-gray-600 text-sm max-w-xs truncate" title={kh.diaChi}>{kh.diaChi}</td>
                  <td className="p-4 text-center">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap ${NHOM[kh.nhom].color}`}>
                      {NHOM[kh.nhom].text}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex justify-center gap-2">
                      <button onClick={() => setSdtChon(kh.sdt)} className="px-3 h-9 rounded-full bg-vnpt-blue text-white text-xs font-bold">Chi tiết</button>
                      <a href={`tel:${kh.sdt}`} title="Gọi điện"
                        className="w-9 h-9 rounded-full bg-green-50 text-green-600 flex items-center justify-center hover:bg-green-500 hover:text-white">📞</a>
                      <a href={`https://zalo.me/${kh.sdt}`} target="_blank" rel="noreferrer" title="Nhắn Zalo"
                        className="w-9 h-9 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center hover:bg-blue-500 hover:text-white font-bold text-xs">Zalo</a>
                      <button onClick={() => handleCopyPhone(kh.sdt)} title="Sao chép SĐT"
                        className="w-9 h-9 rounded-full bg-gray-100 text-gray-600 flex items-center justify-center hover:bg-gray-200">📋</button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        <PhanTrang {...phanTrang} />
      </div>

      {chiTiet && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-8 w-full max-w-2xl shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b pb-3 mb-4">
              <h2 className="text-xl font-bold text-gray-800">{chiTiet.hoTen}</h2>
              <button onClick={() => setSdtChon(null)} aria-label="Đóng" className="text-3xl leading-none text-gray-400 hover:text-red-500">&times;</button>
            </div>
            <p className="text-sm">SĐT: <strong>{chiTiet.sdt}</strong></p>
            <p className="text-sm">CCCD: <strong>{chiTiet.cccd || 'Chưa cung cấp'}</strong></p>
            <p className="text-sm mb-5">Địa chỉ: <strong>{chiTiet.diaChi}</strong></p>

            <h3 className="font-bold text-gray-700 mb-3">Lịch sử yêu cầu ({chiTiet.yeuCau.length})</h3>
            {chiTiet.yeuCau.length === 0 && <p className="text-sm text-gray-400">Khách chưa gửi yêu cầu nào.</p>}
            <ul className="space-y-2">
              {[...chiTiet.yeuCau].reverse().map((y) => {
                const info = getTrangThaiInfo(y.trangThai, y.loaiYeuCau);
                return (
                  <li key={y.id} className="border rounded-xl p-3 flex justify-between items-center gap-3">
                    <div className="text-sm">
                      <p><strong className="text-vnpt-blue">{y.maYeuCau}</strong> • {y.tenGoi}</p>
                      <div className="my-1"><NhanLoai yc={y} /></div>
                      <p className="text-gray-500">Ngày tạo: {y.ngayTao} • Người xử lý: {y.phanCong?.hoTen || 'Chưa ghi nhận'}</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap ${info.color}`}>{info.text}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}