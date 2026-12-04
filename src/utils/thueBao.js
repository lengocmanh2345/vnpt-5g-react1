import { API_URL } from './api';
import { daKetThuc, layLoai, laDangKy, LOAI_YEU_CAU } from './yeuCau';

export const LOAI_SU_CO = ['Mạng chậm', 'Mất kết nối', 'Sóng yếu', 'Sự cố khác'];

// Dịch vụ đang dùng = đơn đăng ký đã HOAN_TAT, cập nhật theo các yêu cầu đổi gói / ngừng dịch vụ đã hoàn tất
export const layThueBao = (yeuCauCuaKhach) => {
  const hoanTat = yeuCauCuaKhach.filter((y) => y.trangThai === 'HOAN_TAT');
  const ds = new Map(hoanTat.filter(laDangKy).map((y) => [y.id, { id: y.id, maDangKy: y.maYeuCau, tenGoi: y.tenGoi, giaTien: y.giaTien, diaChi: y.diaChi, cccd: y.cccd, hoTen: y.hoTen }]));
  [...hoanTat].sort((a, b) => new Date(a.taoLuc || 0) - new Date(b.taoLuc || 0)).forEach((y) => {
    const tb = ds.get(y.thueBaoId);
    if (!tb) return;
    if (layLoai(y) === 'DOI_GOI') Object.assign(tb, { tenGoi: y.tenGoi, giaTien: y.giaTien });
    if (layLoai(y) === 'NGUNG_DV') ds.delete(y.thueBaoId);
  });
  return [...ds.values()];
};

export const yeuCauDangMo = (ds, thueBaoId) => ds.filter((y) => y.thueBaoId === thueBaoId && !daKetThuc(y.trangThai));

export const lyDoKhongGui = (dangMo, loai) => {
  const trung = dangMo.find((y) => loai === 'BAO_SU_CO' ? layLoai(y) === 'BAO_SU_CO' : ['DOI_GOI', 'NGUNG_DV'].includes(layLoai(y)));
  if (!trung) return null;
  return `Đang có yêu cầu ${trung.maYeuCau} (${LOAI_YEU_CAU[layLoai(trung)].ten.toLowerCase()}) chưa xử lý xong.`;
};

export const taoYeuCauDichVu = async ({ sdt, thueBaoId, loai, noiDung, goiMoi, loaiSuCo, dsYeuCau }) => {
  if (!['DOI_GOI', 'NGUNG_DV', 'BAO_SU_CO'].includes(loai)) return { loi: 'Loại yêu cầu không hợp lệ.' };
  const cuaKhach = dsYeuCau.filter((y) => y.sdt === sdt);
  const tb = layThueBao(cuaKhach).find((t) => t.id === thueBaoId);
  if (!tb) return { loi: 'Không tìm thấy dịch vụ đang sử dụng.' };
  const lyDo = lyDoKhongGui(yeuCauDangMo(cuaKhach, thueBaoId), loai);
  if (lyDo) return { loi: lyDo };
  const moTa = (noiDung || '').trim();
  if (loai === 'DOI_GOI' && !goiMoi) return { loi: 'Vui lòng chọn gói muốn đổi.' };
  if (loai === 'DOI_GOI' && goiMoi.tenGoi === tb.tenGoi) return { loi: 'Gói mới phải khác gói đang dùng.' };
  if (loai === 'NGUNG_DV' && !moTa) return { loi: 'Vui lòng nhập lý do ngừng dịch vụ.' };
  if (loai === 'BAO_SU_CO' && !LOAI_SU_CO.includes(loaiSuCo)) return { loi: 'Vui lòng chọn loại sự cố.' };
  if (loai === 'BAO_SU_CO' && !moTa) return { loi: 'Vui lòng mô tả sự cố.' };
  const noiDungKhach = loai === 'BAO_SU_CO' ? `${loaiSuCo}: ${moTa}` : moTa;
  try {
    const token = localStorage.getItem('token');
    if (!token) return { loi: 'Vui lòng đăng nhập lại.' };
    const res = await fetch(`${API_URL}/requests`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      // thue_bao_id: server tự lấy gói hiện tại từ đơn đăng ký gốc (đổi gói thì dùng package_id của gói mới)
      body: JSON.stringify({
        package_id: loai === 'DOI_GOI' ? goiMoi.id : undefined,
        thue_bao_id: thueBaoId,
        note: noiDungKhach,
        loai_yeu_cau: loai,
        noi_dung_khach: noiDungKhach,
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Lỗi tạo yêu cầu');
    return { maYeuCau: data.maYeuCau };
  } catch (error) { return { loi: error.message }; }
};
