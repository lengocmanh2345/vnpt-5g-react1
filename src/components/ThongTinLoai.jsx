import { LOAI_YEU_CAU, layLoai } from '../utils/yeuCau';

// Nhãn loại yêu cầu
export function NhanLoai({ yc }) {
  const loai = LOAI_YEU_CAU[layLoai(yc)];
  return (
    <span className={`inline-block px-2 py-0.5 rounded text-xs font-bold whitespace-nowrap ${loai.color}`}>
      {loai.icon} {loai.ten}
    </span>
  );
}

// Nội dung riêng của yêu cầu đổi gói, ngừng dịch vụ, báo sự cố
export function NoiDungYeuCau({ yc }) {
  const loai = layLoai(yc);
  if (loai === 'DANG_KY') return null;
  return (
    <div className="bg-gray-50 border border-gray-200 rounded-xl p-3 text-sm text-left">
      {loai === 'DOI_GOI' && (
        <p className="font-bold text-gray-800">Đổi từ "{yc.goiCu}" sang "{yc.tenGoi}"</p>
      )}
      {yc.noiDungKhach && (
        <p className="text-gray-700 mt-1">
          <span className="text-gray-500">{loai === 'BAO_SU_CO' ? 'Sự cố: ' : 'Lý do: '}</span>
          {yc.noiDungKhach}
        </p>
      )}
    </div>
  );
}
