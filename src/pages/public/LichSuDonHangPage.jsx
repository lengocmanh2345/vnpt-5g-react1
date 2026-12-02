import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Header from '../../components/Header';
import TheLichHen from '../../components/TheLichHen';
import BoSungHoSo from '../../components/BoSungHoSo';
import { NhanLoai, NoiDungYeuCau } from '../../components/ThongTinLoai';
import Toast from '../../components/Toast'; 
import { IconDangXuat } from '../../components/BieuTuong';
import { getTrangThaiInfo, tenHanhDong, docYeuCau, theoDoiYeuCau, huyYeuCau } from '../../utils/yeuCau';

export default function LichSuDonHangPage() {
  const [donHang, setDonHang] = useState([]);
  const [customerName, setCustomerName] = useState('Khách hàng'); 
  const [toast, setToast] = useState(null);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewTarget, setReviewTarget] = useState(null);
  const [rating, setRating] = useState(5); 
  const [comment, setComment] = useState('');

  const navigate = useNavigate();
  const customerPhone = localStorage.getItem('customerPhone');

  useEffect(() => {
    if (!customerPhone) {
      navigate('/khach-hang/dang-nhap');
      return;
    }

    // Tự cập nhật khi nhân viên đổi trạng thái đơn
    const layDonCuaToi = () => docYeuCau().filter(yc => yc.sdt === customerPhone).reverse();
    const myOrders = layDonCuaToi();
    setDonHang(myOrders);

    const info = JSON.parse(localStorage.getItem('customerInfo'));
    if (info && info.hoTen) {
      setCustomerName(info.hoTen);
    } else if (myOrders.length > 0) {
      setCustomerName(myOrders[0].hoTen);
    }

    return theoDoiYeuCau(() => setDonHang(layDonCuaToi()));
  }, [navigate, customerPhone]);

  const getThanhToanInfo = (tt) => {
    switch (tt) {
      case 'DA_THANH_TOAN': return { text: 'Đã thanh toán', color: 'text-green-600 bg-green-50' };
      case 'THANH_TOAN_KHI_LAP_DAT': return { text: 'Trả khi lắp đặt', color: 'text-orange-600 bg-orange-50' };
      case 'CHUA_THANH_TOAN': return { text: 'Chưa thanh toán', color: 'text-red-600 bg-red-50' };
      default: return { text: 'Chưa xác định', color: 'text-gray-600 bg-gray-50' };
    }
  };

  const handleDangXuat = () => {
    localStorage.removeItem('customerToken');
    localStorage.removeItem('customerPhone');
    localStorage.removeItem('customerInfo'); 
    navigate('/');
  };

  const handleHuyDon = (yc) => {
    if (!window.confirm(`Bạn chắc chắn muốn hủy yêu cầu ${yc.maYeuCau}?`)) return;
    const loi = huyYeuCau(yc.id, customerPhone);
    setDonHang(docYeuCau().filter(y => y.sdt === customerPhone).reverse());
    setToast(loi ? { message: loi, type: 'error' } : { message: 'Đã hủy yêu cầu!', type: 'success' });
  };

  const openReviewModal = (yc) => {
    setReviewTarget(yc);
    setRating(5);
    setComment('');
    setShowReviewModal(true);
  };

  const submitReview = (e) => {
    e.preventDefault();
    let data = JSON.parse(localStorage.getItem('danhSachYeuCau')) || [];
    const index = data.findIndex(yc => yc.id === reviewTarget.id);
    
    if (index !== -1) {
      data[index].danhGia = {
        soSao: rating,
        binhLuan: comment,
        ngayDanhGia: new Date().toLocaleString('vi-VN')
      };
      
      localStorage.setItem('danhSachYeuCau', JSON.stringify(data));
      
      const updatedOrders = [...donHang];
      const orderIndex = updatedOrders.findIndex(o => o.id === reviewTarget.id);
      if (orderIndex !== -1) {
        updatedOrders[orderIndex].danhGia = data[index].danhGia;
        setDonHang(updatedOrders);
      }
      
      setShowReviewModal(false);
      setToast({ message: 'Cảm ơn bạn đã đánh giá dịch vụ!', type: 'success' });
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 relative">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      
      <Header />
      
      <div className="container mx-auto px-6 py-12 max-w-4xl">
        <div className="flex flex-col md:flex-row justify-between items-center mb-8 bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
          <div className="flex items-center gap-4 mb-4 md:mb-0">
            <div className="w-16 h-16 rounded-full bg-blue-50 text-vnpt-blue flex items-center justify-center text-3xl shadow-sm border border-blue-100">
              👤
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Xin chào, {customerName}!</h1>
              <p className="text-gray-500">Số điện thoại: <strong className="text-vnpt-blue">{customerPhone}</strong></p>
            </div>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <Link to="/goi-cuoc" className="bg-vnpt-blue text-white px-6 py-2 rounded-xl font-bold hover:bg-vnpt-darkBlue transition-colors">
              + Đăng ký gói mới
            </Link>
            <Link to="/dich-vu-cua-toi" className="border border-vnpt-blue text-vnpt-blue px-5 py-2 rounded-xl font-bold hover:bg-blue-50">
              📶 Dịch vụ của tôi
            </Link>
            <Link to="/thong-tin-ca-nhan" className="border border-vnpt-blue text-vnpt-blue px-5 py-2 rounded-xl font-bold hover:bg-blue-50">
              ✏️ Thông tin cá nhân
            </Link>
            <button onClick={handleDangXuat} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-slate-600 font-semibold hover:bg-slate-100 transition-colors">
              <IconDangXuat /> Đăng xuất
            </button>
          </div>
        </div>

        <h2 className="text-xl font-bold text-gray-800 mb-6">Lịch sử Yêu cầu / Đơn hàng của bạn</h2>
        
        {donHang.length === 0 ? (
          <div className="text-center bg-white p-12 rounded-3xl shadow-sm border border-gray-100">
            <p className="text-gray-500 text-lg mb-6">Bạn chưa có đơn hàng nào được ghi nhận.</p>
            <Link to="/goi-cuoc" className="bg-vnpt-orange text-white px-8 py-3 rounded-xl font-bold hover:bg-orange-600 shadow-glow-orange transition-all">
              Khám phá các gói cước ngay
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {donHang.map((yc) => {
              const info = getTrangThaiInfo(yc.trangThai, yc.loaiYeuCau);
              const thanhToanInfo = getThanhToanInfo(yc.trangThaiThanhToan);
              
              return (
                <div key={yc.id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <p className="text-sm text-gray-500">Mã đơn: <strong className="text-gray-800">{yc.maYeuCau}</strong></p>
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${info.color}`}>
                          {info.text}
                        </span>
                      </div>
                      <div className="mb-1"><NhanLoai yc={yc} /></div>
                      <p className="font-bold text-xl text-vnpt-blue">{yc.tenGoi}</p>
                      <div className="flex items-center gap-4 mt-1">
                        <p className="text-sm text-gray-500">Ngày gửi: {yc.ngayTao}</p>
                        {/* Hiển thị trạng thái thanh toán */}
                        {(!yc.loaiYeuCau || yc.loaiYeuCau === 'DANG_KY') && (
                          <span className={`px-2 py-0.5 rounded text-xs font-bold ${thanhToanInfo.color}`}>
                            {thanhToanInfo.text}
                          </span>
                        )}
                      </div>
                    </div>
                    
                    <div className="mt-4 md:mt-0 text-right">
                      {yc.ghiChuNhanVien && yc.trangThai !== 'CAN_BO_SUNG' && (
                        <div className="bg-gray-50 p-3 rounded-lg max-w-sm mb-3 text-left">
                          <p className="text-xs text-gray-500 mb-1 font-bold">Ghi chú từ VNPT:</p>
                          <p className="text-sm text-gray-800 italic">"{yc.ghiChuNhanVien}"</p>
                        </div>
                      )}

                      {['CHO_XU_LY', 'CAN_BO_SUNG'].includes(yc.trangThai) && (
                        <button onClick={() => handleHuyDon(yc)} className="bg-red-50 text-red-600 font-bold px-5 py-2 rounded-xl hover:bg-red-100">
                          Hủy yêu cầu
                        </button>
                      )}

                      {(yc.trangThai === 'HOAN_TAT' || yc.danhGia) && (
                        <>
                          {yc.danhGia ? (
                            <div className="bg-yellow-50 border border-yellow-200 p-3 rounded-xl text-left inline-block">
                              <p className="text-xs font-bold text-yellow-800 mb-1">Đánh giá của bạn:</p>
                              <div className="text-yellow-500 text-lg">
                                {'★'.repeat(yc.danhGia.soSao)}{'☆'.repeat(5 - yc.danhGia.soSao)}
                              </div>
                              <p className="text-xs text-gray-600 italic mt-1">"{yc.danhGia.binhLuan}"</p>
                            </div>
                          ) : (
                            <button 
                              onClick={() => openReviewModal(yc)}
                              className="bg-yellow-400 text-vnpt-blue font-bold px-6 py-2 rounded-xl hover:bg-yellow-300 transition-colors shadow-sm"
                            >
                              ⭐ Đánh giá dịch vụ
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </div>

                  {yc.noiDungKhach || yc.goiCu ? <div className="mt-4"><NoiDungYeuCau yc={yc} /></div> : null}

                  {yc.trangThai === 'CAN_BO_SUNG' && (
                    <BoSungHoSo yc={yc} sdt={customerPhone} onXong={(loi) => {
                      setDonHang(docYeuCau().filter(y => y.sdt === customerPhone).reverse());
                      setToast(loi ? { message: loi, type: 'error' } : { message: 'Đã gửi thông tin bổ sung!', type: 'success' });
                    }} />
                  )}

                  {yc.lichHen && <div className="mt-4"><TheLichHen lichHen={yc.lichHen} loai={yc.loaiYeuCau} /></div>}

                  {yc.lichSu?.length > 0 && (
                    <details className="mt-4 border-t pt-3">
                      <summary className="cursor-pointer text-sm font-bold text-vnpt-blue">Xem tiến trình xử lý</summary>
                      <ol className="mt-3 space-y-2 border-l-2 border-blue-100 pl-4">
                        {yc.lichSu.map((ls, idx) => (
                          <li key={idx} className="text-sm">
                            <span className="font-bold text-gray-800">{tenHanhDong(ls.hanhDong, yc.loaiYeuCau)}</span>
                            <span className="text-gray-400"> • {ls.thoiGian}</span>
                          </li>
                        ))}
                      </ol>
                    </details>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* MODAL ĐÁNH GIÁ */}
      {showReviewModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl">
            <h2 className="text-2xl font-bold text-gray-800 mb-2 text-center">Đánh giá dịch vụ</h2>
            <p className="text-center text-gray-500 mb-6 text-sm">Gói cước: {reviewTarget?.tenGoi}</p>
            
            <form onSubmit={submitReview}>
              <div className="flex justify-center gap-2 mb-6">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className={`text-4xl transition-transform hover:scale-110 ${star <= rating ? 'text-yellow-400' : 'text-gray-300'}`}
                  >
                    ★
                  </button>
                ))}
              </div>

              <label className="block text-sm font-bold text-gray-700 mb-2">Cảm nhận của bạn</label>
              <textarea 
                className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-vnpt-blue outline-none mb-6 text-sm"
                rows="3"
                placeholder="Hãy chia sẻ trải nghiệm của bạn về dịch vụ..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              ></textarea>
              
              <div className="flex gap-3">
                <button 
                  type="button"
                  onClick={() => setShowReviewModal(false)}
                  className="flex-1 py-3 bg-gray-100 text-gray-600 rounded-xl font-bold hover:bg-gray-200"
                >
                  Hủy
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-3 bg-vnpt-blue text-white rounded-xl font-bold hover:bg-vnpt-darkBlue"
                >
                  Gửi Đánh Giá
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}