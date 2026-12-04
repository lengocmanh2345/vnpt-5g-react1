import { API_URL } from '../../utils/api';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../components/Header';
import TuVanWidget from '../../components/TuVanWidget';
import RequireLoginModal from '../../components/RequireLoginModal';

export default function GoiCuocPage() {
  const [dsGoiCuoc, setDsGoiCuoc] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchPackages = async () => {
      try {
        const res = await fetch(`${API_URL}/packages`);
        if (res.ok) {
          const data = await res.json();
          const mapped = data.map(item => ({
            id: item.id,
            tenGoi: item.name,
            gia: Number(item.price),
            data: item.data_limit,
            tocDo: item.speed,
            loaiKhach: item.customer_type,
          }));
          setDsGoiCuoc(mapped);
        }
      } catch (error) {
        console.error('Lỗi tải gói cước:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchPackages();
  }, []);

  const handleDangKy = (goiId) => {
    const token = localStorage.getItem('token');
    if (!token) {
      setShowLoginModal(true);
    } else {
      navigate(`/dang-ky?goi=${goiId}`);
    }
  };

  if (loading) return <div className="text-center py-20">Đang tải danh sách gói cước...</div>;

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <RequireLoginModal isOpen={showLoginModal} onClose={() => setShowLoginModal(false)} />
      
      <main className="container mx-auto px-6 py-12 max-w-6xl">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-extrabold text-gray-900 mb-4">Gói Cước 5G VNPT</h1>
          <p className="text-gray-600 text-lg">Lựa chọn gói cước phù hợp với nhu cầu của bạn</p>
        </div>

        {dsGoiCuoc.length === 0 ? (
          <div className="text-center text-gray-500">Hiện chưa có gói cước nào.</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {dsGoiCuoc.map((goi) => (
              <div key={goi.id} className="bg-white rounded-3xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100 flex flex-col">
                <h3 className="text-2xl font-bold text-vnpt-blue mb-2">{goi.tenGoi}</h3>
                <p className="text-3xl font-extrabold text-gray-900 mb-6">
                  {goi.gia.toLocaleString('vi-VN')}đ<span className="text-sm text-gray-400 font-normal">/tháng</span>
                </p>
                <ul className="space-y-3 mb-8 text-gray-600 flex-1">
                  <li className="flex items-center gap-2">⚡ Tốc độ: <strong>{goi.tocDo}</strong></li>
                  <li className="flex items-center gap-2">💾 Data: <strong>{goi.data}</strong></li>
                  <li className="flex items-center gap-2">👤 Đối tượng: {goi.loaiKhach === 'CA_NHAN' ? 'Cá nhân' : 'Tổ chức'}</li>
                </ul>
                <button 
                  onClick={() => handleDangKy(goi.id)}
                  className="w-full py-4 rounded-xl font-bold text-white bg-gradient-to-r from-vnpt-blue to-vnpt-cyan hover:scale-105 transition-transform"
                >
                  Đăng ký ngay
                </button>
              </div>
            ))}
          </div>
        )}
      </main>
      <TuVanWidget />
    </div>
  );
}