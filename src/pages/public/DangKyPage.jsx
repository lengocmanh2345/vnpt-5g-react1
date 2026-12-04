import { API_URL, goiApi, layKhach } from '../../utils/api';
import { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Header from '../../components/Header';
import Toast from '../../components/Toast';

const TEN_THANH_TOAN = { VNPT_MONEY: 'Ví VNPT Money', CHUYEN_KHOAN: 'Chuyển khoản', KHI_LAP_DAT: 'Trả khi lắp đặt' };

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
  const dangGuiRef = useRef(false);
  const [customerInfo] = useState(layKhach);
  
  const [phuongThucThanhToan, setPhuongThucThanhToan] = useState('VNPT_MONEY');
  const [diaChi, setDiaChi] = useState('');
  const [cccd, setCccd] = useState('');
  const [cccdDaKhai, setCccdDaKhai] = useState(false);

  useEffect(() => {
    // Chỉ khách hàng đã đăng nhập mới đăng ký được; địa chỉ/CCCD điền sẵn từ hồ sơ trong CSDL
    if (!customerInfo) {
      navigate('/khach-hang/dang-nhap');
      return;
    }
    goiApi('/me/profile')
      .then((hs) => { setDiaChi(hs.diaChi || ''); setCccd(hs.cccd || ''); setCccdDaKhai(!!hs.cccd); })
      .catch(() => { /* chưa có hồ sơ thì khách tự nhập */ });

    // Gọi API lấy danh sách gói cước từ Database
    const fetchPackages = async () => {
      try {
        const response = await fetch(`${API_URL}/packages`);
        if (response.ok) {
          const data = await response.json();
          const mappedData = data.map(item => ({
            id: item.id,
            tenGoi: item.name,
            gia: Number(item.price),
            data: item.data_limit,
          }));
          setDsGoiCuoc(mappedData);
          
          if (goiId) {
            setGoiChon(mappedData.some((g) => g.id.toString() === goiId) ? goiId : '');
          } else {
            setGoiChon(mappedData[0]?.id.toString() ?? '');
          }
        }
      } catch {
        setToast({ message: 'Lỗi tải danh sách gói cước!', type: 'error' });
      }
    };
    fetchPackages();
  }, [goiId, navigate, customerInfo]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (dangGuiRef.current) return;

    const goiDuocChon = dsGoiCuoc.find(g => g.id.toString() === goiChon.toString());
    if (!goiDuocChon) {
      setToast({ message: 'Vui lòng chọn gói cước hợp lệ!', type: 'error' });
      return;
    }

    if (!diaChi.trim()) {
      setToast({ message: 'Vui lòng nhập địa chỉ lắp đặt!', type: 'error' });
      return;
    }
    if (cccd && !/^\d{12}$/.test(cccd)) {
      setToast({ message: 'Số CCCD phải gồm đúng 12 chữ số!', type: 'error' });
      return;
    }

    dangGuiRef.current = true;
    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      // Thanh toán chỉ là MÔ PHỎNG: lưu phương thức khách chọn, không phát sinh giao dịch
      const noteText = `Phương thức thanh toán (mô phỏng): ${TEN_THANH_TOAN[phuongThucThanhToan]}.`;

      // Gửi yêu cầu xuống Backend
      const response = await fetch(`${API_URL}/requests`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` // Thêm Token để Backend xác thực
        },
        body: JSON.stringify({
          // Bỏ customer_id vì Backend tự lấy từ Token
          package_id: goiDuocChon.id,
          note: noteText,
          loai_yeu_cau: 'DANG_KY',
          dia_chi: diaChi.trim(),
          cccd: cccd || undefined,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setDaGui(true);
        setToast({ message: `Đăng ký thành công! Yêu cầu của bạn đã được gửi đến VNPT.`, type: 'success' });
        setTimeout(() => {
          navigate('/lich-su-don-hang');
        }, 2000);
      } else {
        setToast({ message: data.message || data.error || 'Lỗi gửi yêu cầu, vui lòng thử lại!', type: 'error' });
        dangGuiRef.current = false; // Cho phép bấm lại
        setLoading(false);
      }
    } catch {
      setToast({ message: 'Lỗi kết nối máy chủ!', type: 'error' });
      dangGuiRef.current = false;
      setLoading(false);
    }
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
                <div><span className="text-gray-500">Họ tên:</span> <br/><strong className="text-base">{customerInfo.name}</strong></div>
                <div><span className="text-gray-500">SĐT:</span> <br/><strong className="text-base text-vnpt-blue">{customerInfo.username || customerInfo.phone || 'Đang cập nhật'}</strong></div>
              </div>
              <div className="grid md:grid-cols-2 gap-4 mt-4 text-sm">
                <label className="block">
                  <span className="block text-gray-600 font-bold mb-1">Địa chỉ lắp đặt *</span>
                  <input required value={diaChi} onChange={(e) => setDiaChi(e.target.value)} maxLength={255}
                    placeholder="Số nhà, đường, phường, quận" className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white outline-none focus:ring-2 focus:ring-vnpt-blue" />
                </label>
                <label className="block">
                  <span className="block text-gray-600 font-bold mb-1">Số CCCD (12 số)</span>
                  <input value={cccd} readOnly={cccdDaKhai} inputMode="numeric" maxLength={12}
                    onChange={(e) => setCccd(e.target.value.replace(/\D/g, ''))}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white read-only:bg-gray-100 outline-none focus:ring-2 focus:ring-vnpt-blue" />
                </label>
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

            {/* PHẦN THANH TOÁN */}
            <div className="border-t pt-6">
              <h3 className="font-bold text-gray-800 mb-4 text-lg">Phương thức thanh toán</h3>
              <p className="text-sm text-orange-600 bg-orange-50 p-3 rounded-xl mb-3">
                Thanh toán giả lập phục vụ đồ án, không phát sinh giao dịch thật.
              </p>
              
              <div className="space-y-3">
                <label className={`flex items-center p-4 border rounded-xl cursor-pointer transition-all ${phuongThucThanhToan === 'VNPT_MONEY' ? 'border-vnpt-blue bg-blue-50/30 ring-1 ring-vnpt-blue' : 'border-gray-200 hover:bg-gray-50'}`}>
                  <input type="radio" name="payment" value="VNPT_MONEY" checked={phuongThucThanhToan === 'VNPT_MONEY'} onChange={e => setPhuongThucThanhToan(e.target.value)} className="w-5 h-5 text-vnpt-blue focus:ring-vnpt-blue mr-4" />
                  <div className="flex-1">
                    <span className="font-bold text-gray-800 block">Ví điện tử VNPT Money</span>
                    <span className="text-sm text-gray-500">Thanh toán trực tuyến (giả lập).</span>
                  </div>
                  <span className="text-3xl">📱</span>
                </label>

                <label className={`flex items-center p-4 border rounded-xl cursor-pointer transition-all ${phuongThucThanhToan === 'CHUYEN_KHOAN' ? 'border-vnpt-blue bg-blue-50/30 ring-1 ring-vnpt-blue' : 'border-gray-200 hover:bg-gray-50'}`}>
                  <input type="radio" name="payment" value="CHUYEN_KHOAN" checked={phuongThucThanhToan === 'CHUYEN_KHOAN'} onChange={e => setPhuongThucThanhToan(e.target.value)} className="w-5 h-5 text-vnpt-blue focus:ring-vnpt-blue mr-4" />
                  <div className="flex-1">
                    <span className="font-bold text-gray-800 block">Chuyển khoản Ngân hàng</span>
                    <span className="text-sm text-gray-500">Chuyển khoản trước khi lắp đặt.</span>
                  </div>
                  <span className="text-3xl">🏦</span>
                </label>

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
              <span className="font-bold text-gray-600 text-lg">Cước hằng tháng:</span>
              <span className="font-extrabold text-vnpt-orange text-2xl">
                {goiHienTai ? goiHienTai.gia.toLocaleString('vi-VN') : 0}đ
              </span>
            </div>

            <button disabled={loading || daGui || !goiHienTai} type="submit" className="w-full py-4 mt-6 bg-gradient-to-r from-vnpt-blue to-vnpt-cyan text-white rounded-xl font-bold text-lg hover:shadow-glow-blue transition-all disabled:opacity-50">
              {daGui ? 'Đã gửi yêu cầu' : loading ? 'Đang xử lý...' : 'Gửi Yêu Cầu Đăng Ký'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}