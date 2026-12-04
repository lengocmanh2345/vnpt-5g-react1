import { API_URL, luuPhien } from '../../utils/api';
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Header from '../../components/Header';

export default function CustomerLoginPage() {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true); // true: Đăng nhập, false: Đăng ký
  
  const [formData, setFormData] = useState({ username: '', password: '', fullName: '', phone: '', address: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    // Kiểm tra sơ bộ ở trình duyệt cho người dùng biết lỗi ngay; máy chủ vẫn kiểm tra lại
    if (!isLogin) {
      if (!/^0\d{9}$/.test(formData.phone.trim())) return setError('Số điện thoại phải gồm 10 chữ số, bắt đầu bằng 0.');
      if (formData.password.length < 6) return setError('Mật khẩu phải có ít nhất 6 ký tự.');
      if (formData.fullName.trim().length < 2) return setError('Vui lòng nhập họ tên.');
    }
    setLoading(true);

    try {
      if (isLogin) {
        // === XỬ LÝ ĐĂNG NHẬP ===
        const response = await fetch(`${API_URL}/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: formData.username.trim(), password: formData.password }),
        });
        const data = await response.json();

        if (response.ok) {
          luuPhien(data.token, data.user);

          setSuccess('Đăng nhập thành công! Đang chuyển hướng...');
          setTimeout(() => {
            if (data.user.role === 'admin') navigate('/admin/dashboard');
            else if (data.user.role === 'staff') navigate('/tu-van');
            else navigate('/');
          }, 1000);
        } else {
          setError(data.message || 'Sai tài khoản hoặc mật khẩu');
        }
      } else {
        // === XỬ LÝ ĐĂNG KÝ ===
        const response = await fetch(`${API_URL}/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            phone: formData.phone.trim(),
            password: formData.password,
            full_name: formData.fullName.trim(),
            address: formData.address.trim(),
          }),
        });
        const data = await response.json();

        if (response.ok) {
          setSuccess('Đăng ký thành công! Hãy đăng nhập.');
          setIsLogin(true);
          setFormData({ ...formData, username: formData.phone.trim(), password: '' }); // Điền sẵn SĐT để đăng nhập
        } else {
          setError(data.message || 'Lỗi đăng ký, vui lòng thử lại!');
        }
      }
    } catch {
      setError('Không thể kết nối đến máy chủ.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header />
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl p-8 w-full max-w-md shadow-xl">
          <h1 className="text-2xl font-bold text-center text-vnpt-blue mb-6">
            {isLogin ? 'Đăng nhập' : 'Đăng ký tài khoản'}
          </h1>
          
          {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4 text-sm">{error}</div>}
          {success && <div className="bg-green-50 text-green-600 p-3 rounded-lg mb-4 text-sm">{success}</div>}

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Họ và tên</label>
                  <input type="text" name="fullName" required value={formData.fullName} onChange={handleChange}
                    placeholder="Nhập họ tên" className="w-full border rounded-xl p-3 outline-none focus:ring-2 focus:ring-vnpt-blue" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Số điện thoại</label>
                  <input type="text" name="phone" required value={formData.phone} onChange={handleChange}
                    placeholder="Nhập SĐT" inputMode="numeric" maxLength={10} className="w-full border rounded-xl p-3 outline-none focus:ring-2 focus:ring-vnpt-blue" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Địa chỉ lắp đặt</label>
                  <input type="text" name="address" value={formData.address} onChange={handleChange}
                    placeholder="Số nhà, đường, phường, quận" className="w-full border rounded-xl p-3 outline-none focus:ring-2 focus:ring-vnpt-blue" />
                </div>
              </>
            )}
            
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">
                {isLogin ? 'Tài khoản / Số điện thoại' : 'Mật khẩu'}
              </label>
              <input type={isLogin ? "text" : "password"} name={isLogin ? "username" : "password"} required 
                value={isLogin ? formData.username : formData.password} 
                onChange={handleChange}
                placeholder={isLogin ? "Nhập tài khoản hoặc SĐT" : "Nhập mật khẩu"}
                className="w-full border rounded-xl p-3 outline-none focus:ring-2 focus:ring-vnpt-blue" />
            </div>

            {isLogin && (
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Mật khẩu</label>
                <input type="password" name="password" required value={formData.password} onChange={handleChange}
                  placeholder="Nhập mật khẩu" className="w-full border rounded-xl p-3 outline-none focus:ring-2 focus:ring-vnpt-blue" />
              </div>
            )}

            <button type="submit" disabled={loading} className="w-full py-3 bg-vnpt-blue text-white rounded-xl font-bold hover:bg-vnpt-darkBlue transition-colors disabled:opacity-50">
              {loading ? 'Đang xử lý...' : (isLogin ? 'Đăng nhập' : 'Đăng ký')}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-gray-500">
            {isLogin ? 'Chưa có tài khoản? ' : 'Đã có tài khoản? '}
            <button onClick={() => { setIsLogin(!isLogin); setError(''); setSuccess(''); }} className="text-vnpt-blue font-bold hover:underline">
              {isLogin ? 'Đăng ký ngay' : 'Đăng nhập'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}