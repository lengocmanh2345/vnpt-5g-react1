import { useState } from 'react';

// ----- Quy tắc gợi ý (không dùng AI) -----
const so = (chuoi) => parseFloat(chuoi.replace(',', '.'));

// Đổi tốc độ về Mbps. Không đọc được thì trả về -1
const docTocDo = (chuoi) => {
  const m = String(chuoi).match(/(\d+(?:[.,]\d+)?)\s*([gm])bps/i);
  return m ? so(m[1]) * (m[2].toLowerCase() === 'g' ? 1000 : 1) : -1;
};

// Đổi data về GB mỗi tháng
const docData = (chuoi) => {
  const s = String(chuoi).normalize('NFC').toLowerCase();
  if (s.includes('không giới hạn')) return Infinity;
  const m = s.match(/(\d+(?:[.,]\d+)?)\s*(tb|gb)/);
  if (!m) return -1;
  const gb = so(m[1]) * (m[2] === 'tb' ? 1024 : 1);
  return s.includes('/ngày') ? gb * 30 : gb;
};

const UU_TIEN = {
  GIA: { ten: 'Giá rẻ nhất', diem: (g) => -g.gia },
  TOC_DO: { ten: 'Tốc độ cao nhất', diem: (g) => docTocDo(g.tocDo) },
  DATA: { ten: 'Data nhiều nhất', diem: (g) => docData(g.data) },
};

const NGAN_SACH = [200000, 300000, 400000, 500000];

const timGoi = (danhSach, { loaiKhach, nganSach, uuTien }) => {
  const cungLoai = danhSach.filter((g) => g.loaiKhach === loaiKhach);
  const vuaTien = cungLoai.filter((g) => !nganSach || g.gia <= nganSach);
  const { diem } = UU_TIEN[uuTien];
  // Xếp theo tiêu chí ưu tiên; bằng nhau thì gói rẻ hơn đứng trước
  const ketQua = [...vuaTien]
    .sort((a, b) => (diem(a) === diem(b) ? a.gia - b.gia : diem(a) > diem(b) ? -1 : 1))
    .slice(0, 3);
  // Không có gói vừa tiền thì đưa ra gói rẻ nhất cùng đối tượng để tham khảo
  const thayThe = ketQua.length ? null : [...cungLoai].sort((a, b) => a.gia - b.gia)[0] || null;
  return { ketQua, thayThe };
};

const tien = (n) => `${Number(n).toLocaleString('vi-VN')}đ`;

export default function GoiYGoiCuoc({ danhSach, onXem, onDangKy }) {
  const [mo, setMo] = useState(false);
  const [chon, setChon] = useState({ loaiKhach: 'CA_NHAN', nganSach: 300000, uuTien: 'GIA' });
  const [daHoi, setDaHoi] = useState(null); // tiêu chí của lần gợi ý gần nhất

  const doi = (truong, giaTri) => {
    setChon({ ...chon, [truong]: giaTri });
    setDaHoi(null); // đổi tiêu chí thì ẩn kết quả cũ
  };

  const goiY = daHoi && timGoi(danhSach, daHoi);
  const lopO = 'w-full border rounded-xl p-3 bg-white outline-none focus:ring-2 focus:ring-vnpt-blue';

  const theGoi = (g, nhan) => (
    <div key={g.id} className="bg-white rounded-2xl border border-gray-200 p-4 flex flex-col">
      <p className="text-xs font-bold text-vnpt-orange mb-1">{nhan}</p>
      <p className="font-bold text-gray-800">{g.tenGoi}</p>
      <p className="text-xl font-extrabold text-vnpt-blue">{tien(g.gia)}<span className="text-sm text-gray-400">/tháng</span></p>
      <p className="text-sm text-gray-600 mt-1 mb-3">Tốc độ: {g.tocDo} • Data: {g.data}</p>
      <div className="flex gap-2 mt-auto">
        <button type="button" onClick={() => onXem(g)} className="flex-1 py-2 rounded-xl font-bold text-vnpt-blue border border-vnpt-blue">Chi tiết</button>
        <button type="button" onClick={(e) => onDangKy(e, g.id)} className="flex-1 py-2 rounded-xl font-bold text-white bg-vnpt-blue">Đăng ký</button>
      </div>
    </div>
  );

  return (
    <section className="max-w-4xl mx-auto mb-10">
      <div className="text-center">
        <button type="button" onClick={() => setMo(!mo)} aria-expanded={mo}
          className="px-6 py-3 rounded-full font-bold text-white bg-vnpt-orange shadow-md">
          {mo ? 'Đóng phần gợi ý' : '🎯 Gợi ý gói cho tôi'}
        </button>
      </div>

      {mo && (
        <div className="mt-4 bg-blue-50 rounded-3xl p-5 border border-blue-100">
          <form onSubmit={(e) => { e.preventDefault(); setDaHoi(chon); }} className="grid md:grid-cols-3 gap-4 text-sm font-bold text-gray-700">
            <label>
              <span className="block mb-1">Bạn đăng ký cho</span>
              <select value={chon.loaiKhach} onChange={(e) => doi('loaiKhach', e.target.value)} className={lopO}>
                <option value="CA_NHAN">Cá nhân</option>
                <option value="TO_CHUC">Tổ chức</option>
              </select>
            </label>
            <label>
              <span className="block mb-1">Ngân sách mỗi tháng</span>
              <select value={chon.nganSach} onChange={(e) => doi('nganSach', Number(e.target.value))} className={lopO}>
                {NGAN_SACH.map((n) => <option key={n} value={n}>Tối đa {tien(n)}</option>)}
                <option value={0}>Không giới hạn</option>
              </select>
            </label>
            <label>
              <span className="block mb-1">Bạn ưu tiên</span>
              <select value={chon.uuTien} onChange={(e) => doi('uuTien', e.target.value)} className={lopO}>
                {Object.entries(UU_TIEN).map(([ma, v]) => <option key={ma} value={ma}>{v.ten}</option>)}
              </select>
            </label>
            <button type="submit" className="md:col-span-3 py-3 rounded-xl text-white bg-vnpt-blue">Xem gợi ý</button>
          </form>

          {goiY && (
            <div className="mt-5" aria-live="polite">
              {goiY.ketQua.length > 0 && (
                <>
                  <p className="text-sm text-gray-600 mb-3">
                    Xếp theo tiêu chí <strong>{UU_TIEN[daHoi.uuTien].ten.toLowerCase()}</strong>. Nếu bằng nhau, gói rẻ hơn đứng trước.
                  </p>
                  <div className="grid md:grid-cols-3 gap-3">
                    {goiY.ketQua.map((g, i) => theGoi(g, i === 0 ? 'Đề xuất số 1' : `Lựa chọn ${i + 1}`))}
                  </div>
                </>
              )}
              {goiY.thayThe && (
                <>
                  <p className="text-sm text-gray-700 mb-3">Chưa có gói nào trong ngân sách này. Bạn có thể tham khảo gói rẻ nhất:</p>
                  <div className="max-w-xs">{theGoi(goiY.thayThe, 'Vượt ngân sách')}</div>
                </>
              )}
              {!goiY.ketQua.length && !goiY.thayThe && (
                <p className="text-sm text-gray-600">Hiện chưa có gói cho đối tượng này.</p>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
