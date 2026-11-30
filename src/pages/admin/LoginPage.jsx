import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();
    setError('');

    // Tài khoản mẫu
    if (username === 'admin' && password === '123456') {
      localStorage.setItem('adminToken', 'fake-jwt-token-admin');
      localStorage.setItem('adminName', 'Quản trị viên');
      navigate('/admin/dashboard'); // Đăng nhập thành công chuyển vào trong
    } else {
      setError('Tài khoản hoặc mật khẩu không đúng! (Gợi ý: admin / 123456)');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-orange-50 px-4">
      <div className="bg-white/80 backdrop-blur-xl p-10 rounded-3xl shadow-2xl w-full max-w-md border border-white">
        
        <div className="text-center mb-8">
          <Link to="/" className="text-3xl font-extrabold tracking-tighter text-gradient inline-block mb-2">
            VNPT<span className="text-vnpt-orange">5G</span>
          </Link>
          <h2 className="text-2xl font-bold text-gray-800">Đăng Nhập Quản Trị</h2>
          <p className="text-gray-500 mt-2">Hệ thống quản lý VNPT Kiến An</p>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-6 text-sm text-center font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Tên đăng nhập</label>
            <input 
              type="text" 
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-vnpt-blue outline-none bg-white"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Nhập admin..."
              required
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Mật khẩu</label>
            <input 
              type="password" 
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-vnpt-blue outline-none bg-white"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Nhập 123456..."
              required
            />
          </div>
          <button type="submit" className="w-full py-4 bg-gradient-to-r from-vnpt-blue to-vnpt-cyan text-white rounded-xl font-bold text-lg hover:shadow-glow-blue transition-all">
            Đăng Nhập
          </button>
        </form>
      </div>
    </div>
  );
}