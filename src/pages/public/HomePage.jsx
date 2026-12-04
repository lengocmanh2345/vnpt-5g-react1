import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { goiApi, layKhach } from '../../utils/api';
import Header from '../../components/Header';
import TuVanWidget from '../../components/TuVanWidget';
import RequireLoginModal from '../../components/RequireLoginModal';
import { QuyTrinhDangKy, CauHoiThuongGap } from '../../components/TrangChuThem';
import { HeroGenZ, DaiChuChay, HienKhiCuon } from '../../components/GenZ';
import BaTheChucNang from '../../components/BaTheChucNang';

export default function HomePage() {
  const [dsGoiCuoc, setDsGoiCuoc] = useState([]);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const navigate = useNavigate();

  // Gói nổi bật lấy từ CSDL qua API (trước đây đọc từ localStorage / dữ liệu cứng)
  useEffect(() => {
    goiApi('/packages')
      .then((ds) => setDsGoiCuoc(ds.map((g) => ({ id: g.id, tenGoi: g.name, gia: Number(g.price), tocDo: g.speed, data: g.data_limit }))))
      .catch((e) => console.error('Không tải được gói cước:', e.message));
  }, []);

  const goiNoiBat = dsGoiCuoc.slice(0, 3);

  const handleCopyCode = (code) => {
    navigator.clipboard.writeText(code);
    alert(`Đã sao chép mã: ${code}`);
  };

  const handleDangKyClick = (e, goiId) => {
    e.preventDefault();
    if (!layKhach()) {
      setShowLoginModal(true);
    } else {
      navigate(`/dang-ky?goi=${goiId}`);
    }
  };

  return (
    <div className="min-h-screen relative bg-gray-50 font-sans overflow-hidden">
      <RequireLoginModal isOpen={showLoginModal} onClose={() => setShowLoginModal(false)} />
      
      <Header />
      
      {/* --- 1. HERO --- */}
      <HeroGenZ />

      {/* --- 2. BA CHỨC NĂNG CHÍNH --- */}
      <BaTheChucNang />

      <div className="mt-16">
        <DaiChuChay />
      </div>

      {/* --- 3. GÓI CƯỚC 5G NỔI BẬT --- */}
      <HienKhiCuon>
      <section className="container mx-auto px-6 py-20">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-4">Gói 5G Tiêu Biểu 🔥</h2>
          <div className="w-24 h-1 bg-vnpt-orange mx-auto rounded-full"></div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {goiNoiBat.map((goi, index) => (
            <div key={goi.id} className="group relative bg-white rounded-3xl p-8 shadow-soft hover:shadow-2xl hover:shadow-violet-200 transition-all duration-300 hover:-translate-y-3 hover:-rotate-1 border-2 border-gray-100 hover:border-violet-400 flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-xl font-bold text-vnpt-blue">{goi.tenGoi}</h3>
                  {index === 1 && <span className="bg-gradient-to-r from-vnpt-orange to-red-500 text-white text-xs font-bold px-3 py-1 rounded-full animate-pulse shadow-md">HOT</span>}
                </div>
                <p className="text-4xl font-extrabold text-gray-900 mb-6">{goi.gia.toLocaleString('vi-VN')}đ<span className="text-sm text-gray-400 font-normal">/tháng</span></p>
                <ul className="space-y-3 mb-8 text-gray-600">
                  <li className="flex items-center gap-2">⚡ Tốc độ: <strong>{goi.tocDo}</strong></li>
                  <li className="flex items-center gap-2">💾 Data: <strong>{goi.data}</strong></li>
                  <li className="flex items-center gap-2">🎁 Tặng kèm Modem Wifi 6</li>
                </ul>
              </div>
              <button 
                onClick={(e) => handleDangKyClick(e, goi.id)} 
                className="block text-center w-full py-4 rounded-full font-black text-white bg-gradient-to-r from-vnpt-blue via-violet-600 to-pink-500 hover:scale-105 transition-transform duration-300 shadow-lg"
              >
                Chốt gói này 🚀
              </button>
            </div>
          ))}
        </div>
      </section>
      </HienKhiCuon>

      <HienKhiCuon>
        <QuyTrinhDangKy />
      </HienKhiCuon>

      {/* --- 4. SECTION ƯU ĐÃI --- */}
      <section className="bg-gradient-to-br from-orange-50 to-yellow-50 py-20">
        <div className="container mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-4">Ưu Đãi Đặc Quyền</h2>
            <p className="text-gray-600 text-lg">Săn mã giảm giá cực khủng dành riêng cho khách hàng VNPT Kiến An</p>
          </div>

          <div className="bg-gradient-to-r from-vnpt-orange to-red-500 rounded-3xl p-8 md:p-12 mb-12 flex flex-col md:flex-row items-center justify-between shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-2xl"></div>
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-yellow-300/20 rounded-full blur-xl"></div>
            
            <div className="relative z-10 md:w-2/3 text-center md:text-left mb-6 md:mb-0">
              <span className="bg-yellow-400 text-vnpt-blue font-bold px-4 py-1 rounded-full text-sm inline-block mb-4">HOT NHẤT THÁNG 11</span>
              <h3 className="text-3xl md:text-5xl font-extrabold text-white mb-4 leading-tight">
                Tặng ngay <span className="text-yellow-300">700.000đ</span> <br className="hidden md:block"/> khi lắp đặt Combo Internet + Wifi Mesh
              </h3>
              <p className="text-white/90 text-lg mb-6">Chương trình chỉ áp dụng cho khách hàng đăng ký mới tại khu vực Kiến An.</p>
              <Link to="/goi-cuoc" className="bg-white text-vnpt-orange px-8 py-3 rounded-full font-bold text-lg hover:bg-gray-100 transition-colors shadow-lg inline-block">
                Đăng Ký Ngay
              </Link>
            </div>
            <div className="relative z-10 md:w-1/3 flex justify-center">
              <div className="w-48 h-48 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center border-4 border-white/30 shadow-inner animate-float">
                <span className="text-7xl">🎁</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Coupon 1 */}
            <div className="bg-white rounded-2xl shadow-lg flex relative overflow-hidden border border-orange-100 hover:-translate-y-2 transition-transform duration-300">
              <div className="w-1/3 bg-vnpt-orange text-white flex flex-col items-center justify-center p-4 border-r-2 border-dashed border-white/50">
                <span className="text-3xl font-extrabold">10%</span>
                <span className="text-xs font-bold text-center mt-1">GIẢM GIÁ</span>
              </div>
              <div className="w-2/3 p-5 flex flex-col justify-center relative">
                <h4 className="font-bold text-gray-800 mb-1">Gói Cước 5G</h4>
                <p className="text-xs text-gray-500 mb-3">Giảm 10% cho hóa đơn đầu tiên khi đăng ký trực tuyến.</p>
                <div className="flex items-center justify-between mt-auto">
                  <span className="text-sm font-bold text-vnpt-orange bg-orange-50 px-3 py-1 rounded border border-orange-200">VNPT5G</span>
                  <button onClick={() => handleCopyCode('VNPT5G')} className="text-xs text-vnpt-blue font-bold hover:underline">Sao chép</button>
                </div>
              </div>
            </div>
            {/* Coupon 2 */}
            <div className="bg-white rounded-2xl shadow-lg flex relative overflow-hidden border border-blue-100 hover:-translate-y-2 transition-transform duration-300">
              <div className="w-1/3 bg-vnpt-blue text-white flex flex-col items-center justify-center p-4 border-r-2 border-dashed border-white/50">
                <span className="text-3xl font-extrabold">200K</span>
                <span className="text-xs font-bold text-center mt-1">TIỀN MẶT</span>
              </div>
              <div className="w-2/3 p-5 flex flex-col justify-center relative">
                <h4 className="font-bold text-gray-800 mb-1">Wifi Mesh</h4>
                <p className="text-xs text-gray-500 mb-3">Giảm trực tiếp 200.000đ khi mua thêm thiết bị Mesh.</p>
                <div className="flex items-center justify-between mt-auto">
                  <span className="text-sm font-bold text-vnpt-blue bg-blue-50 px-3 py-1 rounded border border-blue-200">MESH200</span>
                  <button onClick={() => handleCopyCode('MESH200')} className="text-xs text-vnpt-blue font-bold hover:underline">Sao chép</button>
                </div>
              </div>
            </div>
            {/* Coupon 3 */}
            <div className="bg-white rounded-2xl shadow-lg flex relative overflow-hidden border border-cyan-100 hover:-translate-y-2 transition-transform duration-300">
              <div className="w-1/3 bg-vnpt-cyan text-white flex flex-col items-center justify-center p-4 border-r-2 border-dashed border-white/50">
                <span className="text-3xl font-extrabold">FREE</span>
                <span className="text-xs font-bold text-center mt-1">LẮP ĐẶT</span>
              </div>
              <div className="w-2/3 p-5 flex flex-col justify-center relative">
                <h4 className="font-bold text-gray-800 mb-1">Phí Hòa Mạng</h4>
                <p className="text-xs text-gray-500 mb-3">Miễn phí 100% phí lắp đặt cho khách hàng mới.</p>
                <div className="flex items-center justify-between mt-auto">
                  <span className="text-sm font-bold text-vnpt-cyan bg-cyan-50 px-3 py-1 rounded border border-cyan-200">FREESETUP</span>
                  <button onClick={() => handleCopyCode('FREESETUP')} className="text-xs text-vnpt-blue font-bold hover:underline">Sao chép</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* --- 5. TẠI SAO CHỌN VNPT --- */}
      <section className="bg-white py-20 border-t border-gray-100">
        <div className="container mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-4">Tại Sao Chọn VNPT Kiến An?</h2>
            <div className="w-24 h-1 bg-vnpt-blue mx-auto rounded-full"></div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 text-center">
            <div className="p-6 bg-gray-50 rounded-3xl hover:bg-white hover:shadow-xl transition-all duration-300">
              <div className="w-20 h-20 mx-auto bg-blue-100 text-vnpt-blue rounded-full flex items-center justify-center text-4xl mb-6 shadow-sm">🛡️</div>
              <h3 className="text-xl font-bold mb-3 text-gray-800">Bảo Mật Tuyệt Đối</h3>
              <p className="text-gray-500">Hệ thống bảo mật đa lớp, bảo vệ dữ liệu cá nhân và doanh nghiệp 24/7.</p>
            </div>
            <div className="p-6 bg-gray-50 rounded-3xl hover:bg-white hover:shadow-xl transition-all duration-300">
              <div className="w-20 h-20 mx-auto bg-orange-100 text-vnpt-orange rounded-full flex items-center justify-center text-4xl mb-6 shadow-sm">🚀</div>
              <h3 className="text-xl font-bold mb-3 text-gray-800">Lắp Đặt Siêu Tốc</h3>
              <p className="text-gray-500">Đăng ký hôm nay, nhân viên có mặt lắp đặt trong vòng 24h tại khu vực Kiến An.</p>
            </div>
            <div className="p-6 bg-gray-50 rounded-3xl hover:bg-white hover:shadow-xl transition-all duration-300">
              <div className="w-20 h-20 mx-auto bg-cyan-100 text-vnpt-cyan rounded-full flex items-center justify-center text-4xl mb-6 shadow-sm">🎧</div>
              <h3 className="text-xl font-bold mb-3 text-gray-800">Hỗ Trợ Tận Tâm</h3>
              <p className="text-gray-500">Đội ngũ CSKH chuyên nghiệp, sẵn sàng giải đáp mọi thắc mắc của bạn mọi lúc.</p>
            </div>
          </div>
        </div>
      </section>

      {/* --- 6. TIN TỨC & KHUYẾN MÃI --- */}
      <section className="bg-gray-50 py-20">
        <div className="container mx-auto px-6">
          <div className="flex justify-between items-end mb-10">
            <div>
              <h2 className="text-3xl font-extrabold text-gray-900 mb-2">Tin Tức & Khuyến Mãi</h2>
              <p className="text-gray-500">Cập nhật những ưu đãi mới nhất từ VNPT Kiến An</p>
            </div>
            <a href="#" className="text-vnpt-blue font-bold hover:text-vnpt-orange transition-colors hidden md:block">
              Xem tất cả &rarr;
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="group cursor-pointer bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all">
              <div className="overflow-hidden relative h-48 bg-gray-200">
                <img src="https://images.unsplash.com/photo-1544724569-5f546fd6f2b5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" alt="Tin tức" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                <span className="absolute top-4 left-4 bg-vnpt-orange text-white text-xs font-bold px-3 py-1 rounded-full">Khuyến mãi</span>
              </div>
              <div className="p-6">
                <h3 className="text-lg font-bold text-gray-800 group-hover:text-vnpt-blue transition-colors mb-2 line-clamp-2">
                  Tặng ngay 700.000đ khi đăng ký lắp đặt Internet + Wifi Mesh
                </h3>
                <p className="text-gray-500 text-sm">20/11/2026</p>
              </div>
            </div>
            
            <div className="group cursor-pointer bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all">
              <div className="overflow-hidden relative h-48 bg-gray-200">
                <img src="https://images.unsplash.com/photo-1556761175-5973dc0f32e7?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" alt="Tin tức" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                <span className="absolute top-4 left-4 bg-vnpt-blue text-white text-xs font-bold px-3 py-1 rounded-full">Sự kiện</span>
              </div>
              <div className="p-6">
                <h3 className="text-lg font-bold text-gray-800 group-hover:text-vnpt-blue transition-colors mb-2 line-clamp-2">
                  VNPT Hải Phòng khai trương điểm giao dịch mới tại Kiến An
                </h3>
                <p className="text-gray-500 text-sm">15/11/2026</p>
              </div>
            </div>

            <div className="group cursor-pointer bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all">
              <div className="overflow-hidden relative h-48 bg-gray-200">
                <img src="https://images.unsplash.com/photo-1519389950473-47ba0277781c?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" alt="Tin tức" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                <span className="absolute top-4 left-4 bg-green-500 text-white text-xs font-bold px-3 py-1 rounded-full">Hướng dẫn</span>
              </div>
              <div className="p-6">
                <h3 className="text-lg font-bold text-gray-800 group-hover:text-vnpt-blue transition-colors mb-2 line-clamp-2">
                  Cách kiểm tra tốc độ mạng Wifi tại nhà đơn giản nhất
                </h3>
                <p className="text-gray-500 text-sm">10/11/2026</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <HienKhiCuon>
        <CauHoiThuongGap />
      </HienKhiCuon>

      {/* --- 7. FOOTER --- */}
      <footer className="bg-vnpt-darkBlue text-white/80 py-12 text-center text-sm">
        <div className="container mx-auto px-6">
          <p className="mb-2 text-lg font-bold text-white">TẬP ĐOÀN BƯU CHÍNH VIỄN THÔNG VIỆT NAM - VNPT HẢI PHÒNG</p>
          <p>&copy; 2026 VNPT Kiến An. Bảo lưu mọi quyền.</p>
        </div>
      </footer>

      <TuVanWidget />
    </div>
  );
}