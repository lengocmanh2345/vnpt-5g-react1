// Dịch vụ khách đang dùng, và yêu cầu đổi gói / ngừng dịch vụ / báo sự cố
import { docYeuCau, taoMaYeuCau, daKetThuc, layLoai, laDangKy, LOAI_YEU_CAU } from './yeuCau';

export const LOAI_SU_CO = ['Mạng chậm', 'Mất kết nối', 'Sóng yếu', 'Sự cố khác'];

// Mỗi đơn đăng ký đã hoàn tất là một dịch vụ đang dùng.
// Sau đó áp dụng lần lượt các yêu cầu đổi gói, ngừng dịch vụ đã hoàn tất.
export const layThueBao = (yeuCauCuaKhach) => {
  const hoanTat = yeuCauCuaKhach.filter((y) => y.trangThai === 'HOAN_TAT');
  const ds = new Map(
    hoanTat.filter(laDangKy).map((y) => [
      y.id,
      { id: y.id, maDangKy: y.maYeuCau, tenGoi: y.tenGoi, giaTien: y.giaTien, diaChi: y.diaChi, cccd: y.cccd, hoTen: y.hoTen },
    ])
  );

  [...hoanTat]
    .sort((a, b) => (a.hoanTatLuc || 0) - (b.hoanTatLuc || 0))
    .forEach((y) => {
      const tb = ds.get(y.thueBaoId);
      if (!tb) return;
      if (layLoai(y) === 'DOI_GOI') Object.assign(tb, { tenGoi: y.tenGoi, giaTien: y.giaTien });
      if (layLoai(y) === 'NGUNG_DV') ds.delete(y.thueBaoId);
    });

  return [...ds.values()];
};

// Yêu cầu chưa kết thúc của một dịch vụ
export const yeuCauDangMo = (ds, thueBaoId) =>
  ds.filter((y) => y.thueBaoId === thueBaoId && !daKetThuc(y.trangThai));

// Lý do không được gửi loại yêu cầu này, hoặc null nếu được gửi
export const lyDoKhongGui = (dangMo, loai) => {
  // Báo sự cố chỉ trùng với báo sự cố; đổi gói và ngừng dịch vụ chặn lẫn nhau
  const trung = dangMo.find((y) =>
    loai === 'BAO_SU_CO' ? layLoai(y) === 'BAO_SU_CO' : ['DOI_GOI', 'NGUNG_DV'].includes(layLoai(y))
  );
  if (!trung) return null;
  return `Đang có yêu cầu ${trung.maYeuCau} (${LOAI_YEU_CAU[layLoai(trung)].ten.toLowerCase()}) chưa xử lý xong.`;
};

// Trả về { loi } hoặc { maYeuCau }
export const taoYeuCauDichVu = ({ sdt, thueBaoId, loai, noiDung, goiMoi, loaiSuCo }) => {
  if (!['DOI_GOI', 'NGUNG_DV', 'BAO_SU_CO'].includes(loai)) return { loi: 'Loại yêu cầu không hợp lệ.' };

  const ds = docYeuCau();
  const cuaKhach = ds.filter((y) => y.sdt === sdt);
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
  const maYeuCau = taoMaYeuCau(ds);
  const bayGio = Date.now();
  const yc = {
    id: bayGio,
    maYeuCau,
    loaiYeuCau: loai,
    thueBaoId,
    hoTen: tb.hoTen,
    sdt,
    cccd: tb.cccd,
    diaChi: tb.diaChi,
    // Đổi gói: tenGoi là gói mới. Hai loại còn lại: tenGoi là gói đang dùng
    tenGoi: loai === 'DOI_GOI' ? goiMoi.tenGoi : tb.tenGoi,
    giaTien: loai === 'DOI_GOI' ? goiMoi.gia : null,
    goiCu: loai === 'DOI_GOI' ? tb.tenGoi : null,
    noiDungKhach,
    trangThai: 'CHO_XU_LY',
    ngayTao: new Date(bayGio).toLocaleDateString('vi-VN'),
    ghiChuNhanVien: '',
    lichSu: [{
      thoiGian: new Date(bayGio).toLocaleString('vi-VN'),
      thoiDiem: bayGio,
      hanhDong: 'TIẾP NHẬN',
      ghiChu: `Khách gửi yêu cầu ${LOAI_YEU_CAU[loai].ten.toLowerCase()}`,
      nhanVien: tb.hoTen,
    }],
  };
  localStorage.setItem('danhSachYeuCau', JSON.stringify([...ds, yc]));
  return { maYeuCau };
};
