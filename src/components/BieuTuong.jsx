// Bộ biểu tượng nét mảnh dùng chung (kế thừa màu chữ qua currentColor)
function Bt({ children, co = 18, ...rest }) {
  return (
    <svg width={co} height={co} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...rest}>
      {children}
    </svg>
  );
}

export const IconTimKiem = (p) => <Bt {...p}><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></Bt>;
export const IconDienThoai = (p) => <Bt {...p}><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" /></Bt>;
export const IconTraChat = (p) => <Bt {...p}><path d="m17 2 4 4-4 4" /><path d="M3 11v-1a4 4 0 0 1 4-4h14" /><path d="m7 22-4-4 4-4" /><path d="M21 13v1a4 4 0 0 1-4 4H3" /></Bt>;
export const IconTaoYeuCau = (p) => <Bt {...p}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6" /><path d="M12 18v-6" /><path d="M9 15h6" /></Bt>;
export const IconGui = (p) => <Bt {...p}><path d="m22 2-7 20-4-9-9-4z" /><path d="M22 2 11 13" /></Bt>;
export const IconCuoiDai = (p) => <Bt {...p}><circle cx="12" cy="12" r="10" /><path d="M8 14s1.5 2 4 2 4-2 4-2" /><path d="M9 9h.01" /><path d="M15 9h.01" /></Bt>;
export const IconTiaSet = (p) => <Bt {...p}><path d="M13 2 3 14h9l-1 8 10-12h-9z" /></Bt>;
export const IconMuiTenXuong = (p) => <Bt {...p}><path d="M12 5v14" /><path d="m19 12-7 7-7-7" /></Bt>;
export const IconDangXuat = (p) => <Bt {...p}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><path d="m16 17 5-5-5-5" /><path d="M21 12H9" /></Bt>;
export const IconTaiNghe = (p) => <Bt {...p}><path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3" /></Bt>;
export const IconBoLoc = (p) => <Bt {...p}><path d="M3 6h18" /><path d="M7 12h10" /><path d="M10 18h4" /></Bt>;
export const IconBangYeuCau = (p) => <Bt {...p}><rect width="8" height="4" x="8" y="2" rx="1" /><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" /><path d="M12 11h4" /><path d="M12 16h4" /><path d="M8 11h.01" /><path d="M8 16h.01" /></Bt>;
export const IconChat = (p) => <Bt {...p}><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></Bt>;
