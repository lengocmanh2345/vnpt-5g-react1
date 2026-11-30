import { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Header from '../../components/Header';
import Toast from '../../components/Toast';
import { danhSachGoiCuoc } from '../../data/goiCuocData';
import { taoMaYeuCau, daKetThuc } from '../../utils/yeuCau';

export default function DangKyPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const goiId = queryParams.get('goi');

  const [dsGoiCuoc, setDsGoiCuoc] = useState([]);
  const [goiChon, setGoiChon] = useState(goiId || '');
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [daGui, setDaGui] = useState(false);
  const dangGuiRef = useRef(false); // chặn bấm nhiều lần
  const [customerInfo, setCustomerInfo] = useState(null);
  
  // State cho thanh toán
  const [phuongThucThanhToan, setPhuongThucThanhToan] = useState('VNPT_MONEY');

  useEffect(() => {
    const info = JSON.parse(localStorage.getItem('customerInfo'));
    if (!info) {
      navigate('/khach-hang/dang-nhap');
      return;
    }
    setCustomerInfo(info);

    // Nạp giống trang Gói cước: chưa có trong localStorage thì dùng dữ liệu mặc định
    const dataLocal = JSON.parse(localStorage.getItem('danhSachGoiCuoc'));
    const ds = dataLocal && dataLocal.length > 0 ? dataLocal : danhSachGoiCuoc;
    setDsGoiCuoc(ds);

    // Mã gói trên URL không hợp lệ thì bắt khách chọn lại
    if (goiId) {
      setGoiChon(ds.some((g) => g.id.toString() === goiId) ? goiId : '');
    } else {
      setGoiChon(ds[0]?.id ?? '');
    }
  }, [goiId, navigate]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (dangGuiRef.current) return;

    const goiDuocChon = dsGoiCuoc.find(g => g.id.toString() === goiChon.toString());
    if (!goiDuocChon) {
      setToast({ message: 'Vui lòng chọn gói cước hợp lệ!', type: 'error' });
      return;
    }

    const dangXuLy = (JSON.parse(localStorage.getItem('danhSachYeuCau')) || []).find(
      (y) => (!y.loaiYeuCau || y.loaiYeuCau === 'DANG_KY') && y.sdt === customerInfo.sdt && y.tenGoi === goiDuocChon.tenGoi && !daKetThuc(y.trangThai)
    );
    if (dangXuLy) {
      setToast({ message: `Bạn đã có yêu cầu ${dangXuLy.maYeuCau} cho gói này đang được xử lý.`, type: 'error' });
      return;
    }

    dangGuiRef.current = true;
    setLoading(true);

    setTimeout(() => {
      const danhSachCu = JSON.parse(localStorage.getItem('danhSachYeuCau')) || [];
      const maYeuCau = taoMaYeuCau(danhSachCu);
      
      // Xác định trạng thái thanh toán dựa trên phương thức
      let trangThaiThanhToan = 'CHUA_THANH_TOAN';
      if (phuongThucThanhToan === 'VNPT_MONEY') {
        trangThaiThanhToan = 'DA_THANH_TOAN'; // Giả lập thanh toán online thành công
      } else if (phuongThucThanhToan === 'KHI_LAP_DAT') {
        trangThaiThanhToan = 'THANH_TOAN_KHI_LAP_DAT';
      }

      const yeuCauMoi = {
        id: Date.now(),
        maYeuCau: maYeuCau,
        hoTen: customerInfo.hoTen,
        sdt: customerInfo.sdt,
        cccd: customerInfo.cccd,
        diaChi: customerInfo.diaChi,
        tenGoi: goiDuocChon.tenGoi,
        giaTien: goiDuocChon.gia,
        trangThai: 'CHO_XU_LY',
        trangThaiThanhToan: trangThaiThanhToan,
        phuongThucThanhToan: phuongThucThanhToan,
        ngayTao: new Date().toLocaleDateString('vi-VN'),
        ghiChuNhanVien: '',
        lichSu: [{
          thoiGian: new Date().toLocaleString('vi-VN'),
          hanhDong: 'TIẾP NHẬN',
          ghiChu: 'Khách hàng gửi yêu cầu đăng ký',
          nhanVien: 'Hệ thống'
        }]
      };

      localStorage.setItem('danhSachYeuCau', JSON.stringify([...danhSachCu, yeuCauMoi]));

      setLoading(false);
      setDaGui(true); // giữ nút bị khóa đến khi chuyển trang
      setToast({ message: `Đăng ký thành công! Mã yêu cầu: ${maYeuCau}`, type: 'success' });
      
      setTimeout(() => {
        navigate('/lich-su-don-hang');
      }, 2000);

    }, 1500);
  };

  if (!customerInfo) return null;

  const goiHienTai = dsGoiCuoc.find(g => g.id.toString() === goiChon?.toString());

  return (
    <div className="min-h-screen bg-gray-50 relative">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      
      <Header />
      <div className="container mx-auto px-6 py-12 max-w-3xl">
        <div className="bg-white p-8 md:p-12 rounded-3xl shadow-xl border border-gray-100">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-extrabold text-gray-900 mb-2">Xác Nhận & Thanh Toán</h1>
            <p className="text-gray-500">Hoàn tất đăng ký dịch vụ 5G của bạn</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Thông tin khách hàng */}
            <div className="bg-blue-50/50 p-5 rounded-2xl border border-blue-100">
              <h3 className="font-bold text-vnpt-blue mb-3 border-b border-blue-200 pb-2">Thông tin khách hàng</h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div><span className="text-gray-500">Họ tên:</span> <br/><strong className="text-base">{customerInfo.hoTen}</strong></div>
                <div><span className="text-gray-500">SĐT:</span> <br/><strong className="text-base text-vnpt-blue">{customerInfo.sdt}</strong></div>
                <div><span className="text-gray-500">CCCD:</span> <br/><strong className="text-base">{customerInfo.cccd}</strong></div>
                <div><span className="text-gray-500">Địa chỉ:</span> <br/><strong className="text-base">{customerInfo.diaChi}</strong></div>
              </div>
            </div>

            {/* Chọn gói cước */}
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Gói cước đăng ký *</label>
              <select className="w-full px-4 py-4 rounded-xl border border-gray-200 focus:ring-2 focus:ring-vnpt-blue outline-none text-lg font-semibold text-vnpt-blue"
                value={goiChon} onChange={e => setGoiChon(e.target.value)}>
                <option value="" disabled>-- Chọn gói cước --</option>
                {dsGoiCuoc.map(g => (
                  <option key={g.id} value={g.id}>{g.tenGoi} - {g.gia.toLocaleString('vi-VN')}đ/tháng</option>
                ))}
              </select>
            </div>

            {/* PHẦN THANH TOÁN MỚI */}
            <div className="border-t pt-6">
              <h3 className="font-bold text-gray-800 mb-4 text-lg">Phương thức thanh toán</h3>
              <p className="text-sm text-orange-600 bg-orange-50 p-3 rounded-xl mb-3">
                Thanh toán giả lập phục vụ đồ án, không phát sinh giao dịch thật.
              </p>
              
              <div className="space-y-3">
                {/* Option 1: VNPT Money */}
                <label className={`flex items-center p-4 border rounded-xl cursor-pointer transition-all ${phuongThucThanhToan === 'VNPT_MONEY' ? 'border-vnpt-blue bg-blue-50/30 ring-1 ring-vnpt-blue' : 'border-gray-200 hover:bg-gray-50'}`}>
                  <input type="radio" name="payment" value="VNPT_MONEY" checked={phuongThucThanhToan === 'VNPT_MONEY'} onChange={e => setPhuongThucThanhToan(e.target.value)} className="w-5 h-5 text-vnpt-blue focus:ring-vnpt-blue mr-4" />
                  <div className="flex-1">
                    <span className="font-bold text-gray-800 block">Ví điện tử VNPT Money</span>
                    <span className="text-sm text-gray-500">Thanh toán trực tuyến (giả lập).</span>
                  </div>
                  <span className="text-3xl">📱</span>
                </label>

                {/* Option 2: Chuyển khoản */}
                <label className={`flex items-center p-4 border rounded-xl cursor-pointer transition-all ${phuongThucThanhToan === 'CHUYEN_KHOAN' ? 'border-vnpt-blue bg-blue-50/30 ring-1 ring-vnpt-blue' : 'border-gray-200 hover:bg-gray-50'}`}>
                  <input type="radio" name="payment" value="CHUYEN_KHOAN" checked={phuongThucThanhToan === 'CHUYEN_KHOAN'} onChange={e => setPhuongThucThanhToan(e.target.value)} className="w-5 h-5 text-vnpt-blue focus:ring-vnpt-blue mr-4" />
                  <div className="flex-1">
                    <span className="font-bold text-gray-800 block">Chuyển khoản Ngân hàng</span>
                    <span className="text-sm text-gray-500">Chuyển khoản trước khi lắp đặt.</span>
                  </div>
                  <span className="text-3xl">🏦</span>
                </label>

                {/* Option 3: Thanh toán khi lắp đặt */}
                <label className={`flex items-center p-4 border rounded-xl cursor-pointer transition-all ${phuongThucThanhToan === 'KHI_LAP_DAT' ? 'border-vnpt-blue bg-blue-50/30 ring-1 ring-vnpt-blue' : 'border-gray-200 hover:bg-gray-50'}`}>
                  <input type="radio" name="payment" value="KHI_LAP_DAT" checked={phuongThucThanhToan === 'KHI_LAP_DAT'} onChange={e => setPhuongThucThanhToan(e.target.value)} className="w-5 h-5 text-vnpt-blue focus:ring-vnpt-blue mr-4" />
                  <div className="flex-1">
                    <span className="font-bold text-gray-800 block">Thanh toán khi lắp đặt</span>
                    <span className="text-sm text-gray-500">Trả tiền mặt cho nhân viên kỹ thuật.</span>
                  </div>
                  <span className="text-3xl">🚚</span>
                </label>
              </div>
            </div>

            {/* Tổng tiền */}
            <div className="bg-gray-50 p-4 rounded-xl flex justify-between items-center border border-gray-200">
              <span className="font-bold text-gray-600 text-lg">Tổng thanh toán:</span>
              <span className="font-extrabold text-vnpt-orange text-2xl">
                {goiHienTai ? goiHienTai.gia.toLocaleString('vi-VN') : 0}đ
              </span>
            </div>

            <button disabled={loading || daGui || !goiHienTai} type="submit" className="w-full py-4 mt-6 bg-gradient-to-r from-vnpt-blue to-vnpt-cyan text-white rounded-xl font-bold text-lg hover:shadow-glow-blue transition-all disabled:opacity-50">
              {daGui ? 'Đã gửi yêu cầu' : loading ? 'Đang xử lý...' : (phuongThucThanhToan === 'VNPT_MONEY' ? 'Thanh Toán & Hoàn Tất' : 'Hoàn Tất Đăng Ký')}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}