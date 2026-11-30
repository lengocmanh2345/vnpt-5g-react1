import { danhSachGoiCuoc } from '../data/goiCuocData';

const KEY_DS = 'danhSachGoiCuoc'; // danh sách đang dùng, Admin thêm/sửa/xóa ở đây
const KEY_DA_NAP = 'goiCodeDaNap'; // mã các gói trong code đã được nhập

const docMang = (key) => {
  try {
    const v = JSON.parse(localStorage.getItem(key));
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
};

// Mỗi gói trong code chỉ được nhập MỘT lần, nên Admin sửa/xóa sẽ không bị ghi đè
export const dongBoGoiCuoc = () => {
  const ds = docMang(KEY_DS);
  const daNap = new Set(docMang(KEY_DA_NAP).map(String));
  const goiMoi = danhSachGoiCuoc.filter((g) => !daNap.has(String(g.id)));
  if (goiMoi.length === 0) return;

  goiMoi.forEach((goi) => {
    if (!ds.some((g) => g.tenGoi === goi.tenGoi)) {
      // Trùng mã với gói Admin đã thêm thì cấp mã khác
      const trungMa = ds.some((g) => String(g.id) === String(goi.id));
      const id = trungMa
        ? Math.max(0, ...[...ds, ...danhSachGoiCuoc].map((g) => Number(g.id) || 0)) + 1
        : goi.id;
      ds.push({ ...goi, id });
    }
    daNap.add(String(goi.id));
  });

  localStorage.setItem(KEY_DS, JSON.stringify(ds));
  localStorage.setItem(KEY_DA_NAP, JSON.stringify([...daNap]));
};
