import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { danhSachGoiCuoc } from '../../data/goiCuocData';
import Header from '../../components/Header';
import RequireLoginModal from '../../components/RequireLoginModal'; // Import Modal
import { ChiTietGoi, BangSoSanh } from '../../components/XemGoiCuoc';
import GoiYGoiCuoc from '../../components/GoiYGoiCuoc';

export default function GoiCuocPage() {
  const [filter, setFilter] = useState('ALL');
  const [dsGoiCuoc, setDsGoiCuoc] = useState([]);
  const [showLoginModal, setShowLoginModal] = useState(false); // State cho Modal
  const [goiXem, setGoiXem] = useState(null); // gói đang xem chi tiết
  const [idSoSanh, setIdSoSanh] = useState([]);
  const [moSoSanh, setMoSoSanh] = useState(false);

  const navigate = useNavigate(); // Hook điều hướng

  const goiSoSanh = idSoSanh.map((id) => dsGoiCuoc.find((g) => g.id === id)).filter(Boolean);
  const chonSoSanh = (id) =>
    setIdSoSanh((cu) => {
      if (cu.includes(id)) return cu.filter((x) => x !== id);
      return cu.length < 3 ? [...cu, id] : cu;
    });

  useEffect(() => {
    const dataLocal = JSON.parse(localStorage.getItem('danhSachGoiCuoc'));
    if (dataLocal && dataLocal.length > 0) {
      setDsGoiCuoc(dataLocal);
    } else {
      setDsGoiCuoc(danhSachGoiCuoc);
    }
  }, []);

  const filteredGoi = dsGoiCuoc.filter(goi => 
    filter === 'ALL' ? true : goi.loaiKhach === filter
  );

  // Hàm xử lý khi bấm Đăng ký
  const handleDangKyClick = (e, goiId) => {
    e.preventDefault(); // Ngăn chặn chuyển trang mặc định của thẻ Link
    const customerPhone = localStorage.getItem('customerPhone');
    // Đóng cửa sổ đang mở trước khi chuyển bước
    setGoiXem(null);
    setMoSoSanh(false);
    
    if (!customerPhone) {
      // Chưa đăng nhập -> Hiện Modal
      setShowLoginModal(true);
    } else {
      // Đã đăng nhập -> Chuyển sang trang đăng ký
      navigate(`/dang-ky?goi=${goiId}`);
    }
  };

  return (
    <div className={`min-h-screen relative ${goiSoSanh.length ? 'pb-48' : 'pb-20'}`}>
      <RequireLoginModal isOpen={showLoginModal} onClose={() => setShowLoginModal(false)} />
      
      <Header />
      
      <main className="container mx-auto px-6 pt-16">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-extrabold mb-4 text-gray-900">
            Bứt Phá Tốc Độ Với <span className="text-gradient">5G VNPT</span>
          </h1>
          <p className="text-lg text-gray-500 max-w-2xl mx-auto">
            Trải nghiệm mạng siêu tốc, không giới hạn data. Lựa chọn gói cước hoàn hảo dành riêng cho bạn tại Kiến An - Hải Phòng.
          </p>
        </div>

        <GoiYGoiCuoc danhSach={dsGoiCuoc} onXem={setGoiXem} onDangKy={handleDangKyClick} />

        {/* Bộ lọc */}
        <div className="flex justify-center gap-4 mb-10">
          {/* ... (giữ nguyên phần nút bộ lọc) ... */}
          <button onClick={() => setFilter('ALL')} className={`px-8 py-2.5 rounded-full font-bold transition-all ${filter === 'ALL' ? 'bg-vnpt-blue text-white shadow-glow-blue' : 'bg-white text-gray-600 hover:bg-gray-50 shadow-sm'}`}>Tất cả</button>
          <button onClick={() => setFilter('CA_NHAN')} className={`px-8 py-2.5 rounded-full font-bold transition-all ${filter === 'CA_NHAN' ? 'bg-vnpt-blue text-white shadow-glow-blue' : 'bg-white text-gray-600 hover:bg-gray-50 shadow-sm'}`}>Cá nhân</button>
          <button onClick={() => setFilter('TO_CHUC')} className={`px-8 py-2.5 rounded-full font-bold transition-all ${filter === 'TO_CHUC' ? 'bg-vnpt-blue text-white shadow-glow-blue' : 'bg-white text-gray-600 hover:bg-gray-50 shadow-sm'}`}>Tổ chức</button>
        </div>
        
        {/* Danh sách gói */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {filteredGoi.map((goi, index) => (
            <div key={goi.id} className="relative group bg-white rounded-3xl p-8 shadow-soft hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 border border-gray-100 overflow-hidden flex flex-col justify-between">
              {/* ... (giữ nguyên phần hiển thị thông tin gói) ... */}
              <div className="relative z-10">
                <h3 className="text-xl font-bold text-gray-800 mb-2">{goi.tenGoi}</h3>
                <p className="text-sm text-gray-400 mb-6 uppercase tracking-wider font-semibold">
                  Dành cho {goi.loaiKhach === 'CA_NHAN' ? 'Cá nhân' : 'Tổ chức'}
                </p>
                <div className="flex items-baseline mb-6">
                  <span className="text-5xl font-extrabold text-gradient">{goi.gia.toLocaleString()}</span>
                  <span className="text-xl font-bold text-gray-400 ml-1">đ</span>
                  <span className="text-gray-400 ml-2">/tháng</span>
                </div>
                <ul className="space-y-4 mb-8">
                  <li className="flex items-center text-gray-600 font-medium">
                    <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center mr-3 text-vnpt-blue">⚡</div>
                    Tốc độ: <strong className="ml-1">{goi.tocDo}</strong>
                  </li>
                  <li className="flex items-center text-gray-600 font-medium">
                    <div className="w-8 h-8 rounded-full bg-orange-50 flex items-center justify-center mr-3 text-vnpt-orange">💾</div>
                    Data: <strong className="ml-1">{goi.data}</strong>
                  </li>
                </ul>
              </div>
              
              <div className="relative z-10 flex justify-between items-center mb-4 text-sm font-bold">
                <button type="button" onClick={() => setGoiXem(goi)} className="text-vnpt-blue hover:underline">
                  Xem chi tiết
                </button>
                <label className="flex items-center gap-2 text-gray-600 cursor-pointer">
                  <input type="checkbox" checked={idSoSanh.includes(goi.id)}
                    disabled={!idSoSanh.includes(goi.id) && goiSoSanh.length >= 3}
                    onChange={() => chonSoSanh(goi.id)} className="w-4 h-4" />
                  So sánh
                </label>
              </div>

              {/* Nút Đăng Ký (Đã sửa thành button để chặn điều hướng nếu chưa login) */}
              <button 
                onClick={(e) => handleDangKyClick(e, goi.id)} 
                className="relative z-10 block text-center w-full py-4 rounded-2xl font-bold text-white bg-gray-900 hover:bg-vnpt-blue transition-colors duration-300 shadow-lg hover:shadow-glow-blue"
              >
                Đăng Ký Ngay
              </button>
            </div>
          ))}
        </div>
      </main>

      {goiSoSanh.length > 0 && (
        <div className="fixed bottom-4 left-4 right-28 z-40 mx-auto max-w-2xl bg-white border border-gray-200 shadow-2xl rounded-2xl p-4 flex flex-wrap gap-3 items-center justify-between">
          <div className="text-sm">
            <p className="font-bold text-gray-800">Đã chọn {goiSoSanh.length}/3 gói</p>
            <p className="text-gray-500">{goiSoSanh.map((g) => g.tenGoi).join(', ')}</p>
          </div>
          <div className="flex gap-3">
            <button type="button" onClick={() => setIdSoSanh([])} className="px-4 py-2 rounded-xl font-bold text-gray-500 hover:bg-gray-100">
              Bỏ chọn
            </button>
            <button type="button" onClick={() => setMoSoSanh(true)} disabled={goiSoSanh.length < 2}
              className="px-5 py-2 rounded-xl font-bold bg-vnpt-blue text-white disabled:opacity-40">
              So sánh ngay
            </button>
          </div>
        </div>
      )}

      {goiXem && <ChiTietGoi goi={goiXem} onDong={() => setGoiXem(null)} onDangKy={handleDangKyClick} />}
      {moSoSanh && goiSoSanh.length >= 2 && (
        <BangSoSanh danhSach={goiSoSanh} onDong={() => setMoSoSanh(false)} onDangKy={handleDangKyClick} />
      )}
    </div>
  );
}
