// Kiểm tra dữ liệu đầu vào phía máy chủ. Không tin dữ liệu gửi từ trình duyệt.

class LoiNhap extends Error {
  constructor(message, status = 400) { super(message); this.status = status; }
}

const SDT = /^0[0-9]{9}$/;
const CCCD = /^[0-9]{12}$/;
const USERNAME = /^[a-zA-Z0-9_.]{3,50}$/;

const chuoi = (v, ten, { batBuoc = true, toiDa = 255, toiThieu = 1 } = {}) => {
  const s = v == null ? '' : String(v).trim();
  if (!s) {
    if (batBuoc) throw new LoiNhap(`Vui lòng nhập ${ten}.`);
    return null;
  }
  if (s.length < toiThieu) throw new LoiNhap(`${ten} phải có ít nhất ${toiThieu} ký tự.`);
  if (s.length > toiDa) throw new LoiNhap(`${ten} không được dài quá ${toiDa} ký tự.`);
  return s;
};

const soDienThoai = (v) => {
  const s = String(v || '').trim();
  if (!SDT.test(s)) throw new LoiNhap('Số điện thoại phải gồm 10 chữ số, bắt đầu bằng 0.');
  return s;
};

const cccd = (v, batBuoc = false) => {
  const s = String(v || '').trim();
  if (!s) { if (batBuoc) throw new LoiNhap('Vui lòng nhập số CCCD.'); return null; }
  if (!CCCD.test(s)) throw new LoiNhap('Số CCCD phải gồm đúng 12 chữ số.');
  return s;
};

const matKhau = (v, ten = 'Mật khẩu') => {
  const s = v == null ? '' : String(v);
  if (s.length < 6) throw new LoiNhap(`${ten} phải có ít nhất 6 ký tự.`);
  if (s.length > 72) throw new LoiNhap(`${ten} không được dài quá 72 ký tự.`); // giới hạn của bcrypt
  return s;
};

const tenDangNhap = (v) => {
  const s = String(v || '').trim();
  if (!USERNAME.test(s)) throw new LoiNhap('Tài khoản chỉ gồm chữ, số, dấu _ hoặc . (3–50 ký tự).');
  return s;
};

const soNguyenDuong = (v, ten, toiDa = Number.MAX_SAFE_INTEGER) => {
  const n = Number(v);
  if (!Number.isInteger(n) || n <= 0 || n > toiDa) throw new LoiNhap(`${ten} không hợp lệ.`);
  return n;
};

const motTrong = (v, dsHopLe, ten) => {
  if (!dsHopLe.includes(v)) throw new LoiNhap(`${ten} không hợp lệ.`);
  return v;
};

module.exports = { LoiNhap, chuoi, soDienThoai, cccd, matKhau, tenDangNhap, soNguyenDuong, motTrong };
