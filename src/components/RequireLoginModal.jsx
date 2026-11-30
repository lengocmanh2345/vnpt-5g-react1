import { Link } from 'react-router-dom';

export default function RequireLoginModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[9999] p-4">
      <div className="bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl transform transition-all scale-100 text-center">
        <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6">
          <span className="text-4xl">🔒</span>
        </div>
        
        <h3 className="text-2xl font-extrabold text-gray-800 mb-3">Yêu cầu đăng nhập</h3>
        
        <p className="text-gray-500 mb-8 text-sm">
          Để sử dụng tính năng này, bạn cần đăng nhập. 
        </p>
        
        <div className="flex flex-col gap-3">
          <Link 
            to="/khach-hang/dang-nhap" 
            className="w-full py-3.5 bg-gradient-to-r from-vnpt-blue to-vnpt-cyan text-white rounded-xl font-bold hover:shadow-glow-blue transition-all"
          >
            Đăng Nhập Ngay
          </Link>
          <button 
            onClick={onClose}
            className="w-full py-3.5 bg-gray-100 text-gray-600 rounded-xl font-bold hover:bg-gray-200 transition-colors"
          >
            Để sau
          </button>
        </div>
      </div>
    </div>
  );
}