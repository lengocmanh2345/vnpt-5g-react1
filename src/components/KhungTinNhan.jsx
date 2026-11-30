const KHOANG_CACH_NHOM = 10 * 60 * 1000; // cách nhau quá 10 phút thì hiện mốc giờ mới

const cungNguoi = (a, b) => !!a && !!b && a.loai === b.loai && a.hoTen === b.hoTen;
const cachXa = (a, b) => !a || !b || (b.thoiDiem || 0) - (a.thoiDiem || 0) > KHOANG_CACH_NHOM;

const mocGio = (tin) =>
  tin.thoiDiem
    ? new Date(tin.thoiDiem).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' })
    : tin.ngayTao;

// anhKhach: ảnh đại diện của khách. coDaXem: khách này có ghi nhận "đã xem" hay không
export default function KhungTinNhan({ danhSach, anhKhach, coDaXem }) {
  return danhSach.map((tin, i) => {
    const truoc = danhSach[i - 1];
    const sau = danhSach[i + 1];
    const hienGio = cachXa(truoc, tin);
    const dauNhom = hienGio || !cungNguoi(truoc, tin);
    const cuoiNhom = !cungNguoi(tin, sau) || cachXa(tin, sau);
    const cuaToi = tin.loai === 'admin';
    const laBot = tin.loai === 'bot';
    // Bong bóng ở giữa nhóm thì bo góc nhỏ lại phía người gửi
    const goc = cuaToi
      ? `${dauNhom ? '' : 'rounded-tr-md'} ${cuoiNhom ? '' : 'rounded-br-md'}`
      : `${dauNhom ? '' : 'rounded-tl-md'} ${cuoiNhom ? '' : 'rounded-bl-md'}`;

    return (
      <div key={tin.id} className={`nv-hien ${dauNhom ? 'mt-3' : 'mt-0.5'}`}>
        {hienGio && <p className="text-center text-xs font-semibold text-gray-400 my-3">{mocGio(tin)}</p>}
        {dauNhom && (
          <p className={`text-[11px] text-gray-400 mb-1 ${cuaToi ? 'text-right mr-1' : 'ml-11'}`}>
            {laBot ? 'Bot AI (Tự động)' : tin.hoTen}
          </p>
        )}
        <div className={`flex items-end gap-2 ${cuaToi ? 'justify-end' : 'justify-start'}`}>
          {!cuaToi && (
            <div className="w-9 shrink-0">
              {cuoiNhom && (laBot
                ? <span aria-hidden="true" className="w-9 h-9 rounded-full bg-violet-100 flex items-center justify-center">🤖</span>
                : anhKhach)}
            </div>
          )}
          <div title={tin.ngayTao}
            className={`max-w-[70%] px-4 py-2 rounded-3xl text-[15px] leading-snug whitespace-pre-wrap break-words ${goc} ${
              cuaToi
                ? 'bg-gradient-to-br from-blue-500 to-violet-600 text-white'
                : laBot ? 'bg-violet-100 text-violet-900' : 'bg-gray-100 text-gray-900'
            }`}>
            {tin.noiDung}
          </div>
        </div>
        {cuaToi && !sau && (
          <p className="text-right text-[11px] text-gray-400 mt-1 mr-1">
            {coDaXem && tin.khachDaXem ? '✓✓ Đã xem' : '✓ Đã gửi'}
          </p>
        )}
      </div>
    );
  });
}