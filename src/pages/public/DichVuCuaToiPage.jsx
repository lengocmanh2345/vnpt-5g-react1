import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Header from '../../components/Header';
import Toast from '../../components/Toast';
import { danhSachGoiCuoc } from '../../data/goiCuocData';
import { docYeuCau, theoDoiYeuCau, LOAI_YEU_CAU, layLoai } from '../../utils/yeuCau';
import { layThueBao, yeuCauDangMo, lyDoKhongGui, taoYeuCauDichVu, LOAI_SU_CO } from '../../utils/thueBao';

const CAC_NUT = ['DOI_GOI', 'BAO_SU_CO', 'NGUNG_DV'];

const tien = (so) => (so != null ? `${Number(so).toLocaleString('vi-VN')}đ/tháng` : '');

const docGoiCuoc = () => {
  try {
    const ds = JSON.parse(localStorage.getItem('danhSachGoiCuoc'));
    return ds?.length ? ds : danhSachGoiCuoc;
  } catch {
    return danhSachGoiCuoc;
  }
};

// Cửa sổ nhập yêu cầu
function FormYeuCau({ dichVu, loai, onDong, onGui }) {
  const [idGoi, setIdGoi] = useState('');
  const [loaiSuCo, setLoaiSuCo] = useState('');
  const [noiDung, setNoiDung] = useState('');
  const [dongY, setDongY] = useState(false);

  const tatCaGoi = docGoiCuoc();
  const goiHienTai = tatCaGoi.find((g) => g.tenGoi === dichVu.tenGoi);
  // Chỉ cho đổi sang gói khác cùng đối tượng
  const goiDoiDuoc = tatCaGoi.filter(
    (g) => g.tenGoi !== dichVu.tenGoi && (!goiHienTai || g.loaiKhach === goiHienTai.loaiKhach)
  );

  const gui = (e) => {
    e.preventDefault();
    onGui({ loai, noiDung, loaiSuCo, goiMoi: goiDoiDuoc.find((g) => String(g.id) === idGoi) });
  };

  const lopO = 'w-full border rounded-xl p-3 bg-white outline-none focus:ring-2 focus:ring-vnpt-blue';
  const nhanNoiDung = {
    DOI_GOI: 'Lý do đổi gói (không bắt buộc)',
    NGUNG_DV: 'Lý do ngừng dịch vụ',
    BAO_SU_CO: 'Mô tả sự cố',
  }[loai];

  return (
    <div className="fixed inset-0 z-[60] bg-black/50 flex items-center justify-center p-4">
      <form onSubmit={gui} className="bg-white rounded-3xl p-6 w-full max-w-md shadow-2xl space-y-4 text-sm max-h-[90vh] overflow-y-auto">
        <div>
          <h2 className="text-xl font-bold text-gray-800">{LOAI_YEU_CAU[loai].icon} {LOAI_YEU_CAU[loai].ten}</h2>
          <p className="text-gray-500 mt-1">{dichVu.tenGoi} • {dichVu.diaChi}</p>
        </div>

        {loai === 'DOI_GOI' && (
          <label className="block">
            <span className="block font-bold text-gray-700 mb-1">Gói muốn đổi sang</span>
            <select required value={idGoi} onChange={(e) => setIdGoi(e.target.value)} className={lopO}>
              <option value="" disabled>-- Chọn gói mới --</option>
              {goiDoiDuoc.map((g) => <option key={g.id} value={g.id}>{g.tenGoi} - {tien(g.gia)}</option>)}
            </select>
          </label>
        )}

        {loai === 'BAO_SU_CO' && (
          <label className="block">
            <span className="block font-bold text-gray-700 mb-1">Loại sự cố</span>
            <select required value={loaiSuCo} onChange={(e) => setLoaiSuCo(e.target.value)} className={lopO}>
              <option value="" disabled>-- Chọn loại sự cố --</option>
              {LOAI_SU_CO.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </label>
        )}

        <label className="block">
          <span className="block font-bold text-gray-700 mb-1">{nhanNoiDung}</span>
          <textarea rows="3" required={loai !== 'DOI_GOI'} value={noiDung} onChange={(e) => setNoiDung(e.target.value)} className={lopO} />
        </label>

        {loai === 'NGUNG_DV' && (
          <label className="flex gap-2 items-start bg-red-50 text-red-700 rounded-xl p-3">
            <input type="checkbox" required checked={dongY} onChange={(e) => setDongY(e.target.checked)} className="mt-1" />
            Tôi muốn ngừng sử dụng dịch vụ này
          </label>
        )}

        <div className="flex gap-3">
          <button type="button" onClick={onDong} className="flex-1 py-3 bg-gray-100 rounded-xl font-bold text-gray-600">Đóng</button>
          <button type="submit" className="flex-1 py-3 bg-vnpt-blue text-white rounded-xl font-bold">Gửi yêu cầu</button>
        </div>
      </form>
    </div>
  );
}

export default function DichVuCuaToiPage() {
  const navigate = useNavigate();
  const sdt = localStorage.getItem('customerPhone');
  const layCuaToi = () => docYeuCau().filter((y) => y.sdt === sdt);
  const [yeuCau, setYeuCau] = useState(layCuaToi);
  const [dangChon, setDangChon] = useState(null); // { dichVu, loai }
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (!sdt) {
      navigate('/khach-hang/dang-nhap');
      return;
    }
    return theoDoiYeuCau(() => setYeuCau(docYeuCau().filter((y) => y.sdt === sdt)));
  }, [navigate, sdt]);

  const dichVu = layThueBao(yeuCau);

  const gui = (duLieu) => {
    const kq = taoYeuCauDichVu({ sdt, thueBaoId: dangChon.dichVu.id, ...duLieu });
    setYeuCau(layCuaToi());
    if (kq.loi) return setToast({ message: kq.loi, type: 'error' });
    setDangChon(null);
    setToast({ message: `Đã gửi yêu cầu ${kq.maYeuCau}!`, type: 'success' });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      <Header />

      <main className="container mx-auto px-6 py-10 max-w-4xl">
        <div className="flex flex-wrap gap-3 justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Dịch vụ của tôi</h1>
          <Link to="/lich-su-don-hang" className="font-bold text-vnpt-blue hover:underline">Theo dõi yêu cầu đã gửi →</Link>
        </div>

        {dichVu.length === 0 && (
          <div className="bg-white rounded-3xl p-10 text-center shadow-sm">
            <p className="text-gray-500 mb-5">Bạn chưa có dịch vụ nào đang sử dụng. Dịch vụ sẽ hiện ở đây khi đơn đăng ký hoàn tất.</p>
            <Link to="/goi-cuoc" className="inline-block bg-vnpt-orange text-white px-6 py-3 rounded-xl font-bold">Xem gói cước</Link>
          </div>
        )}

        <div className="space-y-4">
          {dichVu.map((tb) => {
            const dangMo = yeuCauDangMo(yeuCau, tb.id);
            return (
              <section key={tb.id} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                <div className="flex flex-wrap gap-2 justify-between items-start">
                  <div>
                    <p className="font-bold text-xl text-vnpt-blue">{tb.tenGoi}</p>
                    <p className="text-sm text-gray-600">{tien(tb.giaTien)}</p>
                    <p className="text-sm text-gray-500">Địa chỉ: {tb.diaChi}</p>
                    <p className="text-xs text-gray-400">Mã đăng ký: {tb.maDangKy}</p>
                  </div>
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-green-100 text-green-800">Đang sử dụng</span>
                </div>

                {dangMo.length > 0 && (
                  <ul className="mt-3 bg-yellow-50 rounded-xl p-3 text-sm text-yellow-800">
                    {dangMo.map((y) => (
                      <li key={y.id}>⏳ {y.maYeuCau}: {LOAI_YEU_CAU[layLoai(y)].ten} đang được xử lý</li>
                    ))}
                  </ul>
                )}

                <div className="mt-4 flex flex-wrap gap-3">
                  {CAC_NUT.map((loai) => {
                    const lyDo = lyDoKhongGui(dangMo, loai);
                    return (
                      <button key={loai} type="button" disabled={!!lyDo} title={lyDo || ''}
                        onClick={() => setDangChon({ dichVu: tb, loai })}
                        className={`px-4 py-2 rounded-xl font-bold text-sm border disabled:opacity-40 ${
                          loai === 'NGUNG_DV' ? 'border-red-300 text-red-600' : 'border-vnpt-blue text-vnpt-blue'
                        }`}>
                        {LOAI_YEU_CAU[loai].icon} {LOAI_YEU_CAU[loai].ten}
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </main>

      {dangChon && <FormYeuCau {...dangChon} onDong={() => setDangChon(null)} onGui={gui} />}
    </div>
  );
}
