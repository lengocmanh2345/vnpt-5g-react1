import { useState } from 'react';
import { taoYeuCauTuChat } from '../utils/yeuCau';
import Toast from './Toast';

export default function TaoYeuCauTuChat({ packageId, note, onSuccess }) {
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const handleTao = async () => {
    setLoading(true);
    const result = await taoYeuCauTuChat(packageId, note, 'DANG_KY');
    setLoading(false);

    if (result.success) {
      setToast({ message: result.message, type: 'success' });
      if (onSuccess) onSuccess(); // Callback để load lại dữ liệu nếu cần
    } else {
      setToast({ message: result.message, type: 'error' });
    }
  };

  return (
    <>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      
      <button 
        onClick={handleTao} 
        disabled={loading}
        className="bg-vnpt-blue text-white px-4 py-2 rounded-lg font-bold disabled:opacity-50"
      >
        {loading ? 'Đang xử lý...' : 'Đăng ký ngay'}
      </button>
    </>
  );
}