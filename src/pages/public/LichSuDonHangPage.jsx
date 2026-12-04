import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Header from '../../components/Header';
import Toast from '../../components/Toast';
import BoSungHoSo from '../../components/BoSungHoSo';
import TheLichHen from '../../components/TheLichHen';
import { NhanLoai, NoiDungYeuCau } from '../../components/ThongTinLoai';
import { IconDangXuat } from '../../components/BieuTuong';
import { layKhach, xoaPhien } from '../../utils/api';
import {
  getTrangThaiInfo, layThanhToan, docYeuCau, theoDoiYeuCau, daTaiYeuCau, huyYeuCau, tenHanhDong, dinhDangLich, daKetThuc,
} from '../../utils/yeuCau';

// Lịch sử yêu cầu của khách – dữ liệu từ API /requests/mine, tự làm mới khi nhân viên xử lý
export default function LichSuDonHangPage() {
  const navigate = useNavigate();
  const khach = layKhach();
  const [donHang, setDonHang] = useState(docYeuCau);
  const [daTai, setDaTai] = useState(daTaiYeuCau());
  const [moLichSu, setMoLichSu] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (!khach) { navigate('/khach-hang/dang-nhap'); return undefined; }
    const dongBo = () => { setDonHang(docYeuCau()); setDaTai(daTaiYeuCau()); };
    dongBo();
    return theoDoiYeuCau(dongBo);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigate]);

  const handleDangXuat = () => {
    xoaPhien();
    navigate('/');
  };

  const huy = async (yc) => {
    if (!window.confirm(`Hủy yêu cầu ${yc.maYeuCau}?`)) return;
    const loi = await huyYeuCau(yc.id);
    setToast(loi ? { message: loi, type: 'error' } : { message: `Đã hủy ${yc.maYeuCau}.`, type: 'success' });
  };

  if (!khach) return null;
  if (!daTai) return <div className="text-center py-20">Đang tải lịch sử yêu cầu...</div>;

  return (
    <div className="min-h-screen bg-gray-50 relative">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      <Header />

      <div className="container mx-auto px-6 py-12 max-w-4xl">
        <div className="flex flex-col md:flex-row justify-between items-center mb-8 bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
          <div className="flex items-center gap-4 mb-4 md:mb-0">
            <div className="w-16 h-16 rounded-full bg-blue-50 text-vnpt-blue flex items-center justify-center text-3xl shadow-sm border border-blue-100">👤</div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Xin chào, {khach.name}!</h1>
              <p className="text-gray-500">SĐT: <strong className="text-vnpt-blue">{khach.username}</strong></p>
            </div>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <Link to="/goi-cuoc" className="bg-vnpt-blue text-white px-6 py-2 rounded-xl font-bold hover:bg-vnpt-darkBlue transition-colors">+ Đăng ký gói mới</Link>
            <Link to="/thong-tin-ca-nhan" className="px-4 py-2 rounded-xl border border-blue-200 text-vnpt-blue font-semibold hover:bg-blue-50">Thông tin cá nhân</Link>
            <button onClick={handleDangXuat} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-slate-600 font-semibold hover:bg-slate-100 transition-colors">
              <IconDangXuat /> Đăng xuất
            </button>
          </div>
        </div>

        <h2 className="text-xl font-bold text-gray-800 mb-6">Yêu cầu bạn đã gửi ({donHang.length})</h2>

        {donHang.length === 0 ? (
          <div className="text-center bg-white p-12 rounded-3xl shadow-sm border border-gray-100">
            <p className="text-gray-500 text-lg mb-6">Bạn chưa gửi yêu cầu nào.</p>
            <Link to="/goi-cuoc" className="bg-vnpt-orange text-white px-8 py-3 rounded-xl font-bold hover:bg-orange-600 shadow-glow-orange transition-all">
              Khám phá các gói cước ngay
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {donHang.map((yc) => {
              const info = getTrangThaiInfo(yc.trangThai, yc.loaiYeuCau);
              const thanhToan = layThanhToan(yc);
              return (
                <article key={yc.id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <p className="text-sm text-gray-500">Mã: <strong className="text-gray-800">{yc.maYeuCau}</strong></p>
                    <NhanLoai yc={yc} />
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${info.color}`}>{info.text}</span>
                  </div>
                  <p className="font-bold text-xl text-vnpt-blue">{yc.tenGoi}
                    <span className="text-sm text-gray-500 font-normal"> · {Number(yc.giaTien).toLocaleString('vi-VN')}đ/tháng</span>
                  </p>
                  <p className="text-sm text-gray-500">
                    Ngày gửi: {yc.ngayTao}
                    {yc.diaChi && <> · Địa chỉ: {yc.diaChi}</>}
                    {thanhToan && <> · Thanh toán (mô phỏng): {thanhToan}</>}
                  </p>
                  {yc.phanCong && <p className="text-sm text-gray-600">Nhân viên phụ trách: <strong>{yc.phanCong.hoTen}</strong></p>}

                  <NoiDungYeuCau yc={yc} />
                  <TheLichHen lichHen={yc.lichHen} loai={yc.loaiYeuCau} />

                  {yc.ghiChu && (
                    <p className={`text-sm rounded-xl p-3 ${yc.trangThai === 'TU_CHOI' ? 'bg-red-50 text-red-700' : 'bg-blue-50 text-gray-700'}`}>
                      <strong>Phản hồi từ VNPT:</strong> {yc.ghiChu}
                    </p>
                  )}

                  {yc.trangThai === 'CAN_BO_SUNG' && (
                    <BoSungHoSo yc={yc} onXong={(loi) => setToast(loi ? { message: loi, type: 'error' } : { message: 'Đã gửi bổ sung cho VNPT.', type: 'success' })} />
                  )}

                  <div className="flex flex-wrap gap-3 pt-1">
                    <button type="button" onClick={() => setMoLichSu(moLichSu === yc.id ? null : yc.id)} className="text-sm font-bold text-vnpt-blue hover:underline">
                      {moLichSu === yc.id ? 'Ẩn tiến trình' : 'Xem tiến trình xử lý'}
                    </button>
                    {yc.trangThai === 'CHO_XU_LY' && (
                      <button type="button" onClick={() => huy(yc)} className="text-sm font-bold text-red-600 hover:underline">Hủy yêu cầu</button>
                    )}
                  </div>

                  {moLichSu === yc.id && (
                    <ol className="border-l-2 border-blue-100 pl-4 space-y-2">
                      {yc.lichSu.map((ls, i) => (
                        <li key={i} className="text-sm">
                          <strong>{tenHanhDong(ls.hanhDong)}</strong>
                          <span className="block text-xs text-gray-400">{dinhDangLich(ls.thoiGian)}</span>
                          {ls.noiDung && ls.hanhDong !== 'PHAN_CONG' && <span className="text-gray-600">{ls.noiDung}</span>}
                        </li>
                      ))}
                      {!daKetThuc(yc.trangThai) && <li className="text-sm text-gray-400">… đang chờ bước tiếp theo</li>}
                    </ol>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
