// Danh sách tin nhắn kiểu ứng dụng chat: gộp nhóm, mốc giờ, ảnh đại diện, trạng thái đã xem
const KHOANG_CACH_NHOM = 10 * 60 * 1000; // cách nhau quá 10 phút thì hiện mốc giờ mới

const cungNguoi = (a, b) => !!a && !!b && a.loai === b.loai && a.hoTen === b.hoTen;
const cachXa = (a, b) => !a || !b || (b.thoiDiem || 0) - (a.thoiDiem || 0) > KHOANG_CACH_NHOM;

const mocGio = (tin) =>
  tin.thoiDiem
    ? new Date(tin.thoiDiem).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' })
    : tin.ngayTao;

// anhKhach: ảnh đại diện của khách. coDaXem: khách này có ghi nhận "đã xem" hay không
export default function KhungTinNhan({ danhSach, anhKhach, coDaXem }) {
  return <>{danhSach.map((tin, i) => {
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
          <p className={`text-[11px] text-gray-400 mb-1 ${cuaToi ? 'text-right mr-1' : 'ml-10'}`}>
            {laBot ? 'Bot AI (Tự động)' : tin.hoTen}
          </p>
        )}
        <div className={`flex items-end gap-2 ${cuaToi ? 'justify-end' : 'justify-start'}`}>
          {!cuaToi && (
            <div className="w-8 shrink-0">
              {cuoiNhom && (laBot
                ? <span aria-hidden="true" className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-600 text-[11px] font-bold flex items-center justify-center">AI</span>
                : anhKhach)}
            </div>
          )}
          <div title={tin.ngayTao}
            className={`max-w-[70%] px-3.5 py-2 rounded-2xl text-[14px] leading-snug whitespace-pre-wrap break-words ${goc} ${
              cuaToi
                ? 'bg-blue-600 text-white'
                : laBot ? 'bg-indigo-50 text-indigo-900' : 'bg-white border border-slate-200 text-slate-800'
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
  })}</>;
}
