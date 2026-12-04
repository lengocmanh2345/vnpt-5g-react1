// Giới hạn số lần thao tác trong một khoảng thời gian (lưu trong bộ nhớ máy chủ).
// Dùng để chống dò mật khẩu và gửi tin dồn dập.
const taoGioiHan = (soLan, cuaSoMs) => {
  const bang = new Map();
  const don = setInterval(() => {
    const now = Date.now();
    for (const [k, ds] of bang) if (!ds.some((t) => now - t < cuaSoMs)) bang.delete(k);
  }, cuaSoMs);
  don.unref();
  return {
    // Ghi nhận một lần và trả về true nếu đã vượt giới hạn
    vuot(khoa) {
      const now = Date.now();
      const ds = (bang.get(khoa) || []).filter((t) => now - t < cuaSoMs);
      ds.push(now);
      bang.set(khoa, ds);
      return ds.length > soLan;
    },
    dangBiChan(khoa) {
      const now = Date.now();
      return (bang.get(khoa) || []).filter((t) => now - t < cuaSoMs).length >= soLan;
    },
    xoa(khoa) { bang.delete(khoa); },
  };
};

module.exports = { taoGioiHan };
