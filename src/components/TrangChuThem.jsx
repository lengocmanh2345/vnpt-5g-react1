// Các khối bổ sung cho trang chủ: quy trình đăng ký và câu hỏi thường gặp
const CAC_BUOC = [
  { icon: '📶', ten: 'Chọn gói cước', moTa: 'Xem, so sánh hoặc dùng phần gợi ý để chọn gói 5G phù hợp.' },
  { icon: '📝', ten: 'Gửi đăng ký', moTa: 'Đăng nhập, kiểm tra thông tin và gửi yêu cầu trực tuyến.' },
  { icon: '📞', ten: 'Liên hệ và duyệt', moTa: 'Nhân viên liên hệ xác nhận. Bạn nhận thông báo khi đơn thay đổi.' },
  { icon: '✅', ten: 'Lắp đặt, hoàn tất', moTa: 'Nhân viên hẹn lịch lắp đặt và cập nhật khi đơn hoàn tất.' },
];

const CAU_HOI = [
  {
    hoi: 'Tôi đăng ký gói cước như thế nào?',
    dap: 'Đăng nhập tài khoản khách hàng, vào mục Gói Cước 5G, chọn gói rồi bấm Đăng ký.',
  },
  {
    hoi: 'Tôi theo dõi yêu cầu của mình ở đâu?',
    dap: 'Sau khi đăng nhập, mở trang tài khoản để xem lịch sử đơn hàng. Chuông thông báo sẽ báo khi đơn có thay đổi.',
  },
  {
    hoi: 'Tôi có hủy đơn được không?',
    dap: 'Bạn hủy được khi đơn đang chờ xử lý hoặc đang cần bổ sung thông tin.',
  },
  {
    hoi: 'Muốn đổi gói, ngừng dịch vụ hoặc báo sự cố thì làm sao?',
    dap: 'Khi đơn đăng ký đã hoàn tất, bạn gửi các yêu cầu này trong mục Dịch Vụ Của Tôi.',
  },
  {
    hoi: 'Tôi cần tư vấn thêm thì liên hệ thế nào?',
    dap: 'Nếu chưa đăng nhập, bạn dùng nút chat ở góc dưới trang chủ. Nếu đã đăng nhập, bạn chọn mục Hỗ Trợ trên thanh menu.',
  },
];

const TieuDe = ({ chinh, phu }) => (
  <div className="text-center mb-12">
    <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-3">{chinh}</h2>
    <p className="text-gray-500">{phu}</p>
    <div className="w-24 h-1 bg-vnpt-orange mx-auto rounded-full mt-4"></div>
  </div>
);

export function QuyTrinhDangKy() {
  return (
    <section id="quy-trinh" className="bg-white py-20 scroll-mt-20">
      <div className="container mx-auto px-6">
        <TieuDe chinh="Đăng Ký 5G Chỉ Với 4 Bước" phu="Gửi yêu cầu trực tuyến và theo dõi tiến trình ngay trên web" />
        <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {CAC_BUOC.map((b, i) => (
            <li key={b.ten} className="group relative bg-gray-50 rounded-3xl p-6 pt-10 text-center border border-gray-100 transition-all duration-300 hover:-translate-y-2 hover:bg-white hover:shadow-xl">
              <span className="absolute -top-5 left-1/2 -translate-x-1/2 w-10 h-10 rounded-full bg-gradient-to-br from-vnpt-blue to-vnpt-cyan text-white font-extrabold flex items-center justify-center shadow-lg">
                {i + 1}
              </span>
              <div aria-hidden="true" className="text-5xl mb-4 transition-transform duration-300 group-hover:scale-110">{b.icon}</div>
              <h3 className="text-lg font-bold text-gray-800 mb-2">{b.ten}</h3>
              <p className="text-sm text-gray-500">{b.moTa}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function CauHoiThuongGap() {
  return (
    <section className="bg-white py-20">
      <div className="container mx-auto px-6 max-w-3xl">
        <TieuDe chinh="Câu Hỏi Thường Gặp" phu="Bấm vào câu hỏi để xem câu trả lời" />
        <div className="space-y-4">
          {CAU_HOI.map((c) => (
            <details key={c.hoi} className="group bg-gray-50 rounded-2xl border border-gray-100 open:bg-blue-50 open:border-blue-200 transition-colors">
              <summary className="cursor-pointer list-none flex justify-between items-center gap-4 p-5 font-bold text-gray-800">
                {c.hoi}
                <span aria-hidden="true" className="text-2xl text-vnpt-blue transition-transform duration-300 group-open:rotate-45">+</span>
              </summary>
              <p className="px-5 pb-5 text-gray-600">{c.dap}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}