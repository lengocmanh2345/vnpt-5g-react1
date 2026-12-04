import { Link } from 'react-router-dom';
import { layKhach } from '../utils/api';

// Ba thẻ ứng với ba phần của đề tài: tư vấn, đăng ký, quản lý yêu cầu
export default function BaTheChucNang() {
  const daDangNhap = !!layKhach();

  const cacThe = [
    {
      icon: '💬', ten: 'Tư vấn', moTa: 'Gợi ý gói hợp nhu cầu và hỏi đáp trực tuyến.',
      nut: 'Tìm gói hợp gu', den: '/goi-cuoc', mau: 'from-vnpt-blue to-cyan-500',
    },
    {
      icon: '📝', ten: 'Đăng ký', moTa: 'Chọn gói và gửi yêu cầu trực tuyến, gọn trong vài bước.',
      nut: 'Đăng ký ngay', den: '/goi-cuoc', mau: 'from-violet-600 to-pink-500',
    },
    {
      icon: '📋', ten: 'Quản lý yêu cầu', moTa: 'Theo dõi đơn, đổi gói và báo sự cố tại một nơi.',
      nut: daDangNhap ? 'Xem đơn của tôi' : 'Đăng nhập để xem',
      den: daDangNhap ? '/lich-su-don-hang' : '/khach-hang/dang-nhap', mau: 'from-orange-500 to-pink-500',
    },
  ];

  return (
    <section className="container mx-auto px-6 -mt-20 relative z-30">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {cacThe.map((t) => (
          // Cả thẻ là một liên kết nên bấm đâu cũng được
          <Link key={t.ten} to={t.den}
            className={`group relative overflow-hidden rounded-3xl p-8 text-white bg-gradient-to-br ${t.mau} shadow-xl flex flex-col transition-all duration-300 hover:-translate-y-3 hover:rotate-1 hover:shadow-2xl`}>
            <span aria-hidden="true" className="absolute -top-10 -right-10 w-36 h-36 rounded-full bg-white/15 transition-transform duration-500 group-hover:scale-150"></span>
            <span aria-hidden="true" className="relative w-20 h-20 rounded-2xl bg-white/20 flex items-center justify-center text-5xl mb-6 -rotate-6 transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110">
              {t.icon}
            </span>
            <h3 className="relative text-2xl font-black mb-2">{t.ten}</h3>
            <p className="relative text-white/90 mb-8">{t.moTa}</p>
            <span className="relative mt-auto self-start inline-flex items-center gap-2 bg-white text-gray-900 px-5 py-2.5 rounded-full font-extrabold text-sm">
              {t.nut}
              <span aria-hidden="true" className="transition-transform group-hover:translate-x-2">→</span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
