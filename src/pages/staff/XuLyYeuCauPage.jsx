import { useEffect, useState } from 'react';
import BoLocNgay from '../../components/BoLocNgay';
import { trongKhoang } from '../../utils/locNgay';
import { useNavigate } from 'react-router-dom';
import { TieuDeNhanVien, SoLieuNhanVien } from '../../components/NhanVienKhung';
import { IconChat } from '../../components/BieuTuong';
import HenLichLapDat from '../../components/HenLichLapDat';
import TheLichHen from '../../components/TheLichHen';
import { NhanLoai, NoiDungYeuCau } from '../../components/ThongTinLoai';
import { docTatCa, theoDoiThayDoi } from '../../utils/chatStorage';
import { layNhanVien, dangXuatNhanVien, TRANG_DANG_NHAP } from '../../utils/auth';
import { chatCuaToiHoacTrong } from '../../utils/nhanChat';
import { layCanhBao } from '../../utils/canhBao';
import {
  docYeuCau, theoDoiYeuCau, chuyenTrangThai,
  getTrangThaiInfo, tenHanhDong, daKetThuc, coHenLich, dinhDangLich,
} from '../../utils/yeuCau';

// Số tin nhắn khách gửi mà chưa nhân viên nào xem
const demTinMoi = () => {
  const taiKhoan = layNhanVien()?.taiKhoan;
  return docTatCa().filter((t) => t.loai === 'khach' && t.daDoc === false
    && chatCuaToiHoacTrong(t.sdt, taiKhoan)).length;
};

// Bước tiếp theo của từng trạng thái
const BUOC_TIEP = {
  CHO_XU_LY: { ma: 'DA_LIEN_HE', ten: 'Đã liên hệ' },
  DA_LIEN_HE: { ma: 'DA_DUYET', ten: 'Duyệt' },
  DA_DUYET: { ma: 'HOAN_TAT', ten: 'Hoàn tất' },
};

// Báo sự cố dùng tên nút riêng
const TEN_NUT_SU_CO = { DA_LIEN_HE: 'Đã liên hệ', DA_DUYET: 'Bắt đầu khắc phục', HOAN_TAT: 'Đã khắc phục xong' };

export default function XuLyYeuCauPage() {
  const navigate = useNavigate();
  const nhanVien = layNhanVien();
  const [danhSach, setDanhSach] = useState(docYeuCau);
  const [tinChatMoi, setTinChatMoi] = useState(demTinMoi);
  const [idChon, setIdChon] = useState(null);
  const [phanHoi, setPhanHoi] = useState('');
  const [thongBao, setThongBao] = useState('');
  const [ngayLoc, setNgayLoc] = useState({ tu: '', den: '' });

  const taiLai = () => setDanhSach(docYeuCau());
  useEffect(() => theoDoiYeuCau(() => setDanhSach(docYeuCau())), []);
  useEffect(() => theoDoiThayDoi(() => setTinChatMoi(demTinMoi())), []);

  if (!nhanVien) return null;

  const hienThi = danhSach.filter((y) => y.phanCong?.taiKhoan === nhanVien.taiKhoan && trongKhoang(y, ngayLoc.tu, ngayLoc.den)).reverse();
  const yc = hienThi.find((y) => y.id === idChon);
  const soTonDong = hienThi.filter((y) => layCanhBao(y)).length;
  // Số liệu tính trên tất cả đơn của tôi, không phụ thuộc bộ lọc ngày
  const donCuaToi = danhSach.filter((y) => y.phanCong?.taiKhoan === nhanVien.taiKhoan);
  const soLieu = [
    { ten: 'Đang xử lý', so: donCuaToi.filter((y) => !daKetThuc(y.trangThai)).length, mau: 'border-l-blue-600' },
    { ten: 'Cần xử lý gấp', so: donCuaToi.filter((y) => layCanhBao(y)).length, mau: 'border-l-orange-500' },
    { ten: 'Khách đã bổ sung', so: donCuaToi.filter((y) => y.boSung?.daBoSung && !daKetThuc(y.trangThai)).length, mau: 'border-l-gray-400' },
    { ten: 'Hoàn tất', so: donCuaToi.filter((y) => y.trangThai === 'HOAN_TAT').length, mau: 'border-l-emerald-600' },
  ];

  const chon = (id) => {
    setIdChon(id);
    setPhanHoi('');
    setThongBao('');
  };

  const thucHien = async (hanhDong, thanhCong) => {
    if (!layNhanVien() || layNhanVien().taiKhoan !== nhanVien.taiKhoan) {
      setThongBao('Phiên đăng nhập đã thay đổi, hãy tải lại trang.');
      return false;
    }
    const loi = await hanhDong();
    taiLai();
    setThongBao(loi || thanhCong);
    if (!loi) setPhanHoi('');
    return !loi;
  };

  const doiTrangThai = (ma) =>
    thucHien(() => chuyenTrangThai(yc.id, ma, phanHoi, nhanVien), 'Đã cập nhật trạng thái.');

  const dangXuat = () => {
    dangXuatNhanVien();
    navigate(TRANG_DANG_NHAP, { replace: true });
  };

  return (
    <div className="h-[100dvh] flex flex-col bg-gray-50">
      <TieuDeNhanVien tieuDe="Xử lý yêu cầu dịch vụ" tenNhanVien={nhanVien.hoTen} chuyenDen={{ to: '/tu-van', nhan: 'Chat tư vấn', icon: <IconChat />, soMoi: tinChatMoi }} onDangXuat={dangXuat} />
      <SoLieuNhanVien soLieu={soLieu} />

      <div className="flex-1 min-h-0 flex flex-col md:flex-row">
        {/* Điện thoại: chỉ hiện một cột – danh sách đơn hoặc chi tiết đơn đang chọn */}
        <aside className={`${yc ? 'hidden md:flex' : 'flex'} md:w-1/3 flex-1 md:flex-none min-h-0 flex-col bg-white border-r`}>
          <h2 className="p-4 border-b font-bold text-gray-800">Đơn của tôi ({hienThi.length})</h2>
          <div className="px-4 py-3 border-b bg-gray-50">
            <BoLocNgay tu={ngayLoc.tu} den={ngayLoc.den} onChange={setNgayLoc} />
          </div>
          {soTonDong > 0 && (
            <p className="px-4 py-2 bg-red-50 text-red-700 text-sm font-bold">⏰ {soTonDong} đơn cần xử lý gấp</p>
          )}
          <div className="flex-1 overflow-y-auto">
            {hienThi.length === 0 && <p className="text-center text-sm text-gray-400 mt-8">Không có yêu cầu nào.</p>}
            {hienThi.map((y) => {
              const info = getTrangThaiInfo(y.trangThai, y.loaiYeuCau);
              return (
                <button key={y.id} onClick={() => chon(y.id)}
                  className={`w-full text-left p-4 border-b ${idChon === y.id ? 'bg-blue-50' : 'hover:bg-gray-50'}`}>
                  <div className="flex justify-between items-center">
                    <strong className="text-vnpt-blue">{y.maYeuCau}</strong>
                    <span className={`px-2 py-1 rounded-full text-xs font-bold ${info.color}`}>{info.text}</span>
                  </div>
                  <p className="text-sm text-gray-800">{y.hoTen} • {y.sdt}</p>
                  <p className="text-xs text-gray-500">{y.tenGoi}</p>
                  <div className="mt-1"><NhanLoai yc={y} /></div>
                  {layCanhBao(y) && <p className="mt-1 text-xs font-bold text-red-600">⏰ {layCanhBao(y)}</p>}
                  {y.boSung?.daBoSung && !daKetThuc(y.trangThai) && (
                    <p className="mt-1 text-xs font-bold text-red-600">🔴 Khách đã bổ sung</p>
                  )}
                </button>
              );
            })}
          </div>
        </aside>

        <main className={`${yc ? 'block' : 'hidden md:block'} flex-1 min-h-0 overflow-y-auto p-4 md:p-6`}>
          {yc && (
            <button type="button" onClick={() => chon(null)} className="md:hidden mb-3 inline-flex items-center gap-1 text-sm font-bold text-vnpt-blue">
              ‹ Danh sách đơn
            </button>
          )}
          {thongBao && <p role="status" className="mb-4 p-3 rounded-xl bg-blue-50 text-vnpt-blue text-sm font-bold">{thongBao}</p>}
          {!yc ? (
            <p className="text-center text-gray-400 mt-10">Chọn một yêu cầu để xem chi tiết.</p>
          ) : (
            <div className="max-w-2xl mx-auto space-y-4">
              <dl className="bg-white rounded-2xl p-5 shadow-sm grid sm:grid-cols-2 gap-3 text-sm">
                {[
                  ['Mã yêu cầu', yc.maYeuCau],
                  ['Loại yêu cầu', <NhanLoai key="loai" yc={yc} />],
                  ['Trạng thái', getTrangThaiInfo(yc.trangThai, yc.loaiYeuCau).text],
                  ['Khách hàng', yc.hoTen],
                  ['Số điện thoại', yc.sdt],
                  ['CCCD', yc.cccd || 'Chưa cung cấp'],
                  ['Địa chỉ', yc.diaChi],
                  [yc.loaiYeuCau === 'DOI_GOI' ? 'Gói mới' : 'Gói cước', yc.tenGoi],
                  ['Giá', yc.giaTien != null ? `${yc.giaTien.toLocaleString('vi-VN')}đ` : '—'],
                  ['Ngày tạo', yc.ngayTao],
                  ['Người xử lý', yc.phanCong.hoTen],
                ].map(([nhan, giaTri]) => (
                  <div key={nhan}>
                    <dt className="text-gray-400">{nhan}</dt>
                    <dd className="font-semibold text-gray-800">{giaTri}</dd>
                  </div>
                ))}
              </dl>

              <NoiDungYeuCau yc={yc} />

              <TheLichHen lichHen={yc.lichHen} loai={yc.loaiYeuCau} />

              {yc.trangThai === 'CAN_BO_SUNG' && (
                <div className="bg-orange-50 border border-orange-200 rounded-xl p-3 text-sm">
                  <p className="font-bold text-orange-700">⏳ Đang chờ khách bổ sung</p>
                  <p className="text-gray-700 mt-1">{yc.boSung?.lyDo}</p>
                </div>
              )}

              {yc.boSung?.daBoSung && !daKetThuc(yc.trangThai) && (
                <div className="bg-green-50 border border-green-200 rounded-xl p-3 text-sm">
                  <p className="font-bold text-green-700">✅ Khách đã bổ sung thông tin</p>
                  <p className="text-gray-500 mt-1">Bạn yêu cầu: {yc.boSung.lyDo}</p>
                  <p className="text-gray-800">Khách trả lời: {yc.boSung.traLoi}</p>
                </div>
              )}

              {yc.trangThai === 'DA_DUYET' && coHenLich(yc) && (
                <HenLichLapDat key={yc.id} yc={yc} onXong={(tin) => { taiLai(); setThongBao(tin); }} />
              )}

              {!daKetThuc(yc.trangThai) && (
                <div className="bg-white rounded-2xl p-5 shadow-sm">
                  <label htmlFor="phanHoi" className="block text-sm font-bold text-gray-700 mb-2">
                    Phản hồi cho khách (khách xem được, bắt buộc khi từ chối hoặc yêu cầu bổ sung)
                  </label>
                  <textarea id="phanHoi" rows="3" value={phanHoi} onChange={(e) => setPhanHoi(e.target.value)}
                    className="w-full border rounded-xl p-3 text-sm outline-none focus:ring-2 focus:ring-vnpt-blue" />
                  <div className="flex flex-wrap gap-3 mt-3">
                    {yc.trangThai !== 'DA_DUYET' && (
                      <button onClick={() => window.confirm('Từ chối yêu cầu này?') && doiTrangThai('TU_CHOI')}
                        className="flex-1 py-3 bg-red-100 text-red-600 rounded-xl font-bold">Từ chối</button>
                    )}
                    {['CHO_XU_LY', 'DA_LIEN_HE'].includes(yc.trangThai) && (
                      <button onClick={() => doiTrangThai('CAN_BO_SUNG')}
                        className="flex-1 py-3 bg-orange-100 text-orange-700 rounded-xl font-bold">Cần bổ sung</button>
                    )}
                    {BUOC_TIEP[yc.trangThai] && (
                      <button onClick={() => doiTrangThai(BUOC_TIEP[yc.trangThai].ma)}
                        className="flex-1 py-3 bg-green-500 text-white rounded-xl font-bold">
                        {yc.loaiYeuCau === 'BAO_SU_CO' ? TEN_NUT_SU_CO[BUOC_TIEP[yc.trangThai].ma] : BUOC_TIEP[yc.trangThai].ten}
                      </button>
                    )}
                  </div>
                </div>
              )}

              <div className="bg-white rounded-2xl p-5 shadow-sm">
                <h2 className="font-bold text-gray-800 mb-3">Nhật ký xử lý</h2>
                {!yc.lichSu?.length && <p className="text-sm text-gray-400">Chưa có lịch sử.</p>}
                <ol className="space-y-2">
                  {yc.lichSu?.map((ls, i) => (
                    <li key={i} className="text-sm border-l-2 border-blue-100 pl-3">
                      <strong>{tenHanhDong(ls.hanhDong)}</strong>{ls.nguoi ? ` • ${ls.nguoi}` : ''}
                      <span className="block text-xs text-gray-400">{dinhDangLich(ls.thoiGian)}</span>
                      {ls.noiDung && <span className="text-gray-600">{ls.noiDung}</span>}
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
