import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { dangNhapNoiBo } from '../../utils/auth';

export default function CustomerLoginPage() {
  // view: 'login' | 'register' | 'forgot'
  const [view, setView] = useState('login'); 
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  // State cho Đăng nhập
  const [loginData, setLoginData] = useState({ username: '', password: '' });

  // State cho Đăng ký
  const [registerData, setRegisterData] = useState({
    hoTen: '', sdt: '', password: '', cccd: '', diaChi: ''
  });

  // State cho Quên mật khẩu
  const [forgotSdt, setForgotSdt] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [forgotStep, setForgotStep] = useState(1); // 1: Nhập SĐT, 2: Nhập OTP & MK mới
  const [generatedOtp, setGeneratedOtp] = useState(''); // Mã OTP giả lập

  // Xử lý Đăng nhập
  const handleLogin = (e) => {
    e.preventDefault();
    setError('');

    // Kiểm tra Admin và Nhân viên
    const trangNoiBo = dangNhapNoiBo(loginData.username, loginData.password);
    if (trangNoiBo) {
      navigate(trangNoiBo);
      return;
    }

    // Kiểm tra Khách hàng
    const customers = JSON.parse(localStorage.getItem('customers')) || [];
    const user = customers.find(c => c.sdt === loginData.username && c.password === loginData.password);
    
    if (user) {
      localStorage.setItem('customerToken', 'fake-customer-token');
      localStorage.setItem('customerPhone', user.sdt);
      localStorage.setItem('customerInfo', JSON.stringify(user)); 
      navigate('/goi-cuoc'); 
    } else {
      setError('Tài khoản hoặc mật khẩu không đúng!');
    }
  };

  // Xử lý Đăng ký
  const handleRegister = (e) => {
    e.preventDefault();
    setError('');

    if (registerData.sdt.length !== 10) return setError('Số điện thoại phải đủ 10 số!');
    if (registerData.cccd.length !== 12) return setError('CCCD phải đủ 12 số!');

    const customers = JSON.parse(localStorage.getItem('customers')) || [];
    if (customers.find(c => c.sdt === registerData.sdt)) {
      return setError('Số điện thoại này đã được đăng ký!');
    }

    const newCustomer = { ...registerData, id: Date.now() };
    localStorage.setItem('customers', JSON.stringify([...customers, newCustomer]));
    
    localStorage.setItem('customerToken', 'fake-customer-token');
    localStorage.setItem('customerPhone', newCustomer.sdt);
    localStorage.setItem('customerInfo', JSON.stringify(newCustomer));
    
    navigate('/goi-cuoc');
  };

  // Xử lý Quên mật khẩu - Bước 1: Gửi OTP
  const handleSendOtp = (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const customers = JSON.parse(localStorage.getItem('customers')) || [];
    const user = customers.find(c => c.sdt === forgotSdt);

    if (!user) {
      return setError('Số điện thoại này chưa được đăng ký trong hệ thống!');
    }

    // Giả lập tạo mã OTP ngẫu nhiên 6 số
    const randomOtp = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedOtp(randomOtp);
    setForgotStep(2);
    setSuccess(`Mã OTP của bạn là: ${randomOtp} (Đây là tin nhắn giả lập)`);
  };

  // Xử lý Quên mật khẩu - Bước 2: Đổi mật khẩu
  const handleResetPassword = (e) => {
    e.preventDefault();
    setError('');

    if (otp !== generatedOtp) {
      return setError('Mã OTP không chính xác!');
    }
    if (newPassword.length < 6) {
      return setError('Mật khẩu mới phải có ít nhất 6 ký tự!');
    }

    let customers = JSON.parse(localStorage.getItem('customers')) || [];
    const index = customers.findIndex(c => c.sdt === forgotSdt);

    if (index !== -1) {
      customers[index].password = newPassword;
      localStorage.setItem('customers', JSON.stringify(customers));
      
      setSuccess('Đổi mật khẩu thành công! Vui lòng đăng nhập lại.');
      setTimeout(() => {
        setView('login');
        setForgotStep(1);
        setForgotSdt('');
        setOtp('');
        setNewPassword('');
        setSuccess('');
      }, 2000);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 relative overflow-hidden py-10">
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-vnpt-orange/10 blur-[100px]"></div>
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-blue-100/30 blur-[100px]"></div>

      <div className="bg-white/90 backdrop-blur-xl p-8 md:p-10 rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.05)] w-full max-w-md border border-white relative z-10">
        
        <div className="text-center mb-8">
          <Link to="/" className="text-4xl font-extrabold tracking-tighter text-gradient inline-block mb-2">
            VNPT<span className="text-vnpt-orange">5G</span>
          </Link>
          <h2 className="text-2xl font-bold text-gray-800 mt-2">
            {view === 'login' && 'Đăng Nhập Hệ Thống'}
            {view === 'register' && 'Đăng Ký Tài Khoản'}
            {view === 'forgot' && 'Khôi Phục Mật Khẩu'}
          </h2>
        </div>

        {/* Thông báo Lỗi / Thành công */}
        {error && <div className="bg-red-50 text-red-600 p-3 rounded-xl mb-4 text-sm text-center font-medium border border-red-100">{error}</div>}
        {success && <div className="bg-green-50 text-green-700 p-3 rounded-xl mb-4 text-sm text-center font-medium border border-green-100">{success}</div>}

        {/* --- FORM ĐĂNG NHẬP --- */}
        {view === 'login' && (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Số điện thoại / Tên đăng nhập</label>
              <input required type="text" placeholder="Nhập SĐT hoặc tên đăng nhập..." className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-vnpt-blue outline-none"
                value={loginData.username} onChange={e => setLoginData({...loginData, username: e.target.value})} />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Mật khẩu</label>
              <input required type="password" placeholder="Nhập mật khẩu..." className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-vnpt-blue outline-none"
                value={loginData.password} onChange={e => setLoginData({...loginData, password: e.target.value})} />
            </div>
            
            <div className="flex justify-end">
              <button type="button" onClick={() => { setView('forgot'); setError(''); setSuccess(''); }} className="text-sm text-vnpt-blue font-semibold hover:underline">
                Quên mật khẩu?
              </button>
            </div>

            <button type="submit" className="w-full py-4 mt-2 bg-gradient-to-r from-vnpt-blue to-vnpt-cyan text-white rounded-xl font-bold text-lg hover:shadow-glow-blue transition-all">
              Đăng Nhập
            </button>
          </form>
        )}

        {/* --- FORM ĐĂNG KÝ --- */}
        {view === 'register' && (
          <form onSubmit={handleRegister} className="space-y-3">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Họ và tên *</label>
              <input required type="text" className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-vnpt-blue outline-none"
                value={registerData.hoTen} onChange={e => setRegisterData({...registerData, hoTen: e.target.value})} />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Số điện thoại *</label>
              <input required type="tel" pattern="[0-9]{10}" title="Nhập 10 số" className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-vnpt-blue outline-none"
                value={registerData.sdt} onChange={e => setRegisterData({...registerData, sdt: e.target.value})} />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Mật khẩu *</label>
              <input required type="password" className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-vnpt-blue outline-none"
                value={registerData.password} onChange={e => setRegisterData({...registerData, password: e.target.value})} />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Số CCCD *</label>
              <input required type="text" pattern="[0-9]{12}" title="Nhập 12 số" className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-vnpt-blue outline-none"
                value={registerData.cccd} onChange={e => setRegisterData({...registerData, cccd: e.target.value})} />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Địa chỉ lắp đặt *</label>
              <input required type="text" className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-vnpt-blue outline-none"
                value={registerData.diaChi} onChange={e => setRegisterData({...registerData, diaChi: e.target.value})} />
            </div>
            <button type="submit" className="w-full py-3.5 mt-2 bg-gradient-to-r from-vnpt-orange to-yellow-500 text-white rounded-xl font-bold text-lg hover:shadow-glow-orange transition-all">
              Tạo Tài Khoản
            </button>
          </form>
        )}

        {/* --- FORM QUÊN MẬT KHẨU --- */}
        {view === 'forgot' && (
          <>
            {forgotStep === 1 && (
              <form onSubmit={handleSendOtp} className="space-y-4">
                <p className="text-sm text-gray-500 text-center mb-4">Nhập số điện thoại đã đăng ký để nhận mã xác thực OTP.</p>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Số điện thoại</label>
                  <input required type="tel" placeholder="Nhập SĐT..." className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-vnpt-blue outline-none"
                    value={forgotSdt} onChange={e => setForgotSdt(e.target.value)} />
                </div>
                <button type="submit" className="w-full py-4 mt-2 bg-gradient-to-r from-vnpt-blue to-vnpt-cyan text-white rounded-xl font-bold text-lg hover:shadow-glow-blue transition-all">
                  Gửi Mã OTP
                </button>
              </form>
            )}

            {forgotStep === 2 && (
              <form onSubmit={handleResetPassword} className="space-y-4">
                <p className="text-sm text-gray-500 text-center mb-4">Mã OTP đã được gửi đến SĐT <strong>{forgotSdt}</strong>. Vui lòng kiểm tra tin nhắn.</p>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Mã OTP</label>
                  <input required type="text" placeholder="Nhập 6 số OTP..." className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-vnpt-blue outline-none font-bold tracking-widest text-center text-lg"
                    value={otp} onChange={e => setOtp(e.target.value)} />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Mật khẩu mới</label>
                  <input required type="password" placeholder="Nhập mật khẩu mới..." className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-vnpt-blue outline-none"
                    value={newPassword} onChange={e => setNewPassword(e.target.value)} />
                </div>
                <button type="submit" className="w-full py-4 mt-2 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl font-bold text-lg hover:shadow-glow-green transition-all">
                  Đổi Mật Khẩu
                </button>
              </form>
            )}
          </>
        )}

        {/* Nút chuyển đổi giữa Đăng nhập / Đăng ký / Quên MK */}
        <div className="mt-6 text-center text-sm text-gray-500">
          {view === 'login' && (
            <>Chưa có tài khoản? <button onClick={() => { setView('register'); setError(''); setSuccess(''); }} className="ml-1 font-bold text-vnpt-blue hover:underline">Đăng ký ngay</button></>
          )}
          {view === 'register' && (
            <>Đã có tài khoản? <button onClick={() => { setView('login'); setError(''); setSuccess(''); }} className="ml-1 font-bold text-vnpt-blue hover:underline">Đăng nhập ngay</button></>
          )}
          {view === 'forgot' && (
            <button onClick={() => { setView('login'); setForgotStep(1); setError(''); setSuccess(''); }} className="font-bold text-vnpt-blue hover:underline flex items-center justify-center gap-1 mx-auto">
              &larr; Quay lại đăng nhập
            </button>
          )}
        </div>

      </div>
    </div>
  );
}