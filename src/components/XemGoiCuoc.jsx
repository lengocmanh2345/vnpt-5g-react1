// Cửa sổ xem chi tiết và bảng so sánh gói cước
const tien = (so) => `${Number(so).toLocaleString('vi-VN')}đ`;
const doiTuong = (loai) => (loai === 'CA_NHAN' ? 'Cá nhân' : 'Tổ chức');

const CAC_DONG = [
  ['Giá mỗi tháng', (g) => tien(g.gia)],
  ['Tạm tính 12 tháng', (g) => tien(g.gia * 12)],
  ['Tốc độ', (g) => g.tocDo],
  ['Data', (g) => g.data],
  ['Đối tượng', (g) => doiTuong(g.loaiKhach)],
];

const GHI_CHU = 'Tạm tính 12 tháng = giá tháng × 12, chưa tính ưu đãi hoặc phí khác.';

function KhungNoi({ tieuDe, rong, onDong, children }) {
  return (
    <div className="fixed inset-0 z-[60] bg-black/50 flex items-center justify-center p-4" onClick={onDong}>
      <div role="dialog" aria-modal="true" aria-label={tieuDe} onClick={(e) => e.stopPropagation()}
        className={`bg-white rounded-3xl p-6 w-full ${rong} max-h-[90vh] overflow-y-auto shadow-2xl`}>
        <div className="flex justify-between items-start gap-4 mb-4">
          <h2 className="text-2xl font-bold text-gray-800">{tieuDe}</h2>
          <button type="button" onClick={onDong} aria-label="Đóng" className="text-3xl leading-none text-gray-400 hover:text-red-500">&times;</button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function ChiTietGoi({ goi, onDong, onDangKy }) {
  return (
    <KhungNoi tieuDe={goi.tenGoi} rong="max-w-md" onDong={onDong}>
      <dl className="divide-y">
        {CAC_DONG.map(([nhan, lay]) => (
          <div key={nhan} className="flex justify-between gap-4 py-3">
            <dt className="text-gray-500">{nhan}</dt>
            <dd className="font-bold text-gray-800 text-right">{lay(goi)}</dd>
          </div>
        ))}
      </dl>
      <p className="text-xs text-gray-400 mt-2">{GHI_CHU}</p>
      <button type="button" onClick={(e) => onDangKy(e, goi.id)} className="mt-5 w-full py-3 rounded-xl font-bold text-white bg-vnpt-blue">
        Đăng Ký Gói Này
      </button>
    </KhungNoi>
  );
}

export function BangSoSanh({ danhSach, onDong, onDangKy }) {
  const giaThapNhat = Math.min(...danhSach.map((g) => g.gia));
  return (
    <KhungNoi tieuDe="So sánh gói cước" rong="max-w-3xl" onDong={onDong}>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr>
              <th className="p-3 text-left text-gray-500">Tiêu chí</th>
              {danhSach.map((g) => (
                <th key={g.id} className="p-3 text-vnpt-blue min-w-[130px]">
                  {g.tenGoi}
                  {g.gia === giaThapNhat && (
                    <span className="block mt-1 text-xs text-green-600">Giá thấp nhất</span>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {CAC_DONG.map(([nhan, lay]) => (
              <tr key={nhan} className="border-t">
                <th className="p-3 text-left font-medium text-gray-500">{nhan}</th>
                {danhSach.map((g) => <td key={g.id} className="p-3 text-center font-semibold text-gray-800">{lay(g)}</td>)}
              </tr>
            ))}
            <tr className="border-t">
              <td />
              {danhSach.map((g) => (
                <td key={g.id} className="p-3 text-center">
                  <button type="button" onClick={(e) => onDangKy(e, g.id)} className="px-4 py-2 rounded-xl font-bold text-white bg-vnpt-blue">
                    Đăng ký
                  </button>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <p className="text-xs text-gray-400 mt-2">{GHI_CHU}</p>
    </KhungNoi>
  );
}