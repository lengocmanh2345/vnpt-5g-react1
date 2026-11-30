import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import './genz.css';

const TU_KHOA = ['Tư vấn trực tuyến', 'Gợi ý gói cước', 'Đăng ký online', 'Theo dõi đơn', 'Báo sự cố'];

// ----- Phần đầu trang -----
export function HeroGenZ() {
  return (
    <section className="genz-nen relative w-full pt-16 pb-32 overflow-hidden">
      <div aria-hidden="true">
        <div className="genz-bay absolute -top-20 -left-20 w-80 h-80 rounded-full bg-pink-500/30 blur-3xl"></div>
        <div className="genz-bay-cham absolute bottom-0 right-0 w-96 h-96 rounded-full bg-vnpt-cyan/30 blur-3xl"></div>
        <div className="genz-bay absolute top-1/3 left-1/2 w-56 h-56 rounded-full bg-vnpt-orange/30 blur-3xl"></div>
      </div>

      <div className="container mx-auto px-6 relative z-10 flex flex-col md:flex-row items-center gap-12">
        <div className="md:w-3/5 text-center md:text-left">
          <p className="inline-block -rotate-2 bg-yellow-300 text-gray-900 font-extrabold px-4 py-1.5 rounded-full text-sm mb-6 shadow-lg">
            ⚡ 5G tại Kiến An, Hải Phòng
          </p>
          <h1 className="text-5xl md:text-7xl font-black text-white leading-tight tracking-tight mb-6">
            Lướt 5G
            <span className="genz-chu block pb-2">Chất riêng bạn</span>
          </h1>
          <p className="text-lg text-white/80 mb-8 max-w-lg mx-auto md:mx-0">
            Chọn gói hợp gu, hỏi đáp trực tuyến, đăng ký và theo dõi đơn ngay trên web. Gọn, nhanh, dễ dùng ✨
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
            <Link to="/goi-cuoc" className="genz-nut bg-gradient-to-r from-yellow-300 via-orange-400 to-pink-500 text-gray-900 px-8 py-4 rounded-full font-black text-lg shadow-xl hover:scale-105 transition-transform">
              🚀 Chọn gói ngay
            </Link>
            <a href="#quy-trinh" className="px-8 py-4 rounded-full font-bold text-lg text-white bg-white/10 backdrop-blur border border-white/30 hover:bg-white/20 transition-colors">
              👀 Cách đăng ký
            </a>
          </div>
        </div>

        {/* Điện thoại minh họa vẽ bằng CSS, không dùng ảnh ngoài */}
        <div aria-hidden="true" className="md:w-2/5 flex justify-center">
          <div className="relative">
            <div className="genz-bay w-60 h-[420px] rounded-[2.5rem] border-8 border-gray-900 bg-gradient-to-b from-vnpt-blue via-violet-600 to-pink-500 shadow-2xl rotate-6 flex flex-col items-center justify-center">
              <div className="absolute top-3 w-20 h-5 rounded-full bg-gray-900"></div>
              <div className="relative flex items-center justify-center w-32 h-32">
                <span className="genz-song absolute inset-0 rounded-full border-4 border-white/70"></span>
                <span className="genz-song absolute inset-0 rounded-full border-4 border-white/50" style={{ animationDelay: '1.2s' }}></span>
                <span className="text-6xl font-black text-white">5G</span>
              </div>
              <p className="mt-6 text-white font-bold">Sẵn sàng kết nối</p>
            </div>
            <div className="genz-bay-cham absolute top-10 -left-16 bg-white rounded-2xl rounded-bl-none px-4 py-3 shadow-xl text-sm font-bold text-gray-800">
              💬 Cần tư vấn gói nào?
            </div>
            <div className="genz-bay absolute bottom-16 -right-12 bg-white rounded-2xl px-4 py-3 shadow-xl text-sm font-bold text-gray-800" style={{ animationDelay: '1s' }}>
              🔔 Đơn đã được duyệt
            </div>
            <span className="genz-bay absolute -top-6 right-0 text-4xl">🔥</span>
            <span className="genz-bay-cham absolute -bottom-4 -left-8 text-4xl">🎧</span>
          </div>
        </div>
      </div>
    </section>
  );
}

// ----- Dải chữ chạy ngang -----
export function DaiChuChay() {
  return (
    <div className="genz-khung overflow-hidden bg-gradient-to-r from-vnpt-orange via-pink-500 to-violet-600 py-3 -rotate-1 scale-105">
      <div className="genz-dai flex w-max">
        {/* Lặp hai lần để chữ chạy liền mạch */}
        {[0, 1].map((lan) => (
          <ul key={lan} aria-hidden={lan === 1} className="flex shrink-0">
            {[...TU_KHOA, ...TU_KHOA].map((tu, i) => (
              <li key={i} className="px-6 text-white font-black uppercase whitespace-nowrap">✦ {tu}</li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}

// ----- Bọc một khối để nó hiện dần khi cuộn tới -----
export function HienKhiCuon({ children }) {
  const ref = useRef(null);
  const [hien, setHien] = useState(() => typeof IntersectionObserver === 'undefined');

  useEffect(() => {
    if (hien) return;
    const quanSat = new IntersectionObserver(([muc]) => {
      if (muc.isIntersecting) setHien(true);
    }, { threshold: 0.05 });
    quanSat.observe(ref.current);
    return () => quanSat.disconnect();
  }, [hien]);

  return <div ref={ref} className={hien ? 'genz-hien' : 'genz-an'}>{children}</div>;
}
