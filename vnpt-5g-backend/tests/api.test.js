// Kiểm thử tự động các tiêu chí nghiệm thu TC01–TC11 (TC12 xem tests/tc12-backup.sh)
// Yêu cầu: CSDL đã nạp database/schema.sql + database/seed.sql, file .env trỏ đúng CSDL.
// Chạy:  npm test
const { test, describe, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const path = require('node:path');
const request = require('supertest');
const app = require('../app');
const db = require('../db');

const api = request(app);
const duoi = String(Date.now()).slice(-8);
const SDT_A = `09${duoi}`;              // khách A tạo trong lúc test
const SDT_B = `08${duoi}`;              // khách B
const MK = 'Matkhau@123';

const dangNhap = async (username, password) => {
  const r = await api.post('/api/login').send({ username, password });
  assert.equal(r.status, 200, `Đăng nhập ${username} thất bại: ${r.body.message}`);
  return r.body.token;
};
const auth = (t) => ({ Authorization: `Bearer ${t}` });

let tokenAdmin; let tokenNv01; let tokenNv02; let tokenA; let tokenB;
let idYeuCau; let idGoiMoi;

before(async () => {
  tokenAdmin = await dangNhap('admin', 'Admin@123');
  tokenNv01 = await dangNhap('nv01', 'Nhanvien@123');
  tokenNv02 = await dangNhap('nv02', 'Nhanvien@123');
});

after(async () => { await db.end(); });

describe('Tài khoản và xác thực', () => {
  test('TC01 – Đăng ký hợp lệ: lưu tài khoản trong CSDL, mật khẩu được băm', async () => {
    const r = await api.post('/api/register').send({ phone: SDT_A, password: MK, full_name: 'Khách Kiểm Thử A', address: '1 Lê Lợi, Kiến An' });
    assert.equal(r.status, 201);
    const [rows] = await db.query('SELECT u.password, u.role, c.address FROM users u JOIN customers c ON c.user_id = u.id WHERE u.phone = ?', [SDT_A]);
    assert.equal(rows.length, 1);
    assert.equal(rows[0].role, 'customer');
    assert.match(rows[0].password, /^\$2[aby]\$10\$/, 'mật khẩu phải là chuỗi bcrypt');
    assert.notEqual(rows[0].password, MK);
    await api.post('/api/register').send({ phone: SDT_B, password: MK, full_name: 'Khách Kiểm Thử B', address: '2 Lê Lợi, Kiến An' }).expect(201);
    tokenA = await dangNhap(SDT_A, MK);
    tokenB = await dangNhap(SDT_B, MK);
  });

  test('TC01b – Đăng ký sai dữ liệu bị từ chối (SĐT sai, mật khẩu ngắn)', async () => {
    assert.equal((await api.post('/api/register').send({ phone: '12345', password: MK, full_name: 'X Y' })).status, 400);
    assert.equal((await api.post('/api/register').send({ phone: '0911111119', password: '123', full_name: 'X Y' })).status, 400);
  });

  test('TC02 – Trùng số điện thoại: từ chối và báo lỗi', async () => {
    const r = await api.post('/api/register').send({ phone: SDT_A, password: MK, full_name: 'Người Khác' });
    assert.equal(r.status, 409);
    assert.match(r.body.message, /đã được đăng ký/);
    const [[{ n }]] = await db.query('SELECT COUNT(*) AS n FROM users WHERE phone = ?', [SDT_A]);
    assert.equal(n, 1);
  });

  test('TC03 – Sai mật khẩu: không cho đăng nhập, không cấp token', async () => {
    const r = await api.post('/api/login').send({ username: SDT_A, password: 'sai-mat-khau' });
    assert.equal(r.status, 401);
    assert.equal(r.body.token, undefined);
    const inj = await api.post('/api/login').send({ username: "' OR '1'='1", password: "' OR '1'='1" });
    assert.equal(inj.status, 401, 'chuỗi SQL injection không được đăng nhập');
  });

  test('TC04 – Khách gọi API quản trị: bị từ chối', async () => {
    assert.equal((await api.get('/api/users?role=staff').set(auth(tokenA))).status, 403);
    assert.equal((await api.post('/api/packages').set(auth(tokenA)).send({ name: 'Hack', price: 1, speed: '1', data_limit: '1' })).status, 403);
    assert.equal((await api.get('/api/stats').set(auth(tokenA))).status, 403);
    assert.equal((await api.get('/api/users')).status, 401, 'không có token → 401');
    assert.equal((await api.get('/api/users').set(auth('token.gia.mao'))).status, 401, 'token giả → 401');
    assert.equal((await api.post('/api/reset-password').send({ phone: SDT_A, new_password: 'x' })).status, 404, 'API đặt lại mật khẩu không xác thực đã bị gỡ');
  });
});

describe('Gói cước', () => {
  test('TC05 – Thêm/sửa gói cước: dữ liệu đồng bộ ra trang công khai', async () => {
    const ten = `5G Test ${duoi}`;
    const them = await api.post('/api/packages').set(auth(tokenAdmin)).send({ name: ten, price: 123000, speed: '300 Mbps', data_limit: '600GB', customer_type: 'CA_NHAN' });
    assert.equal(them.status, 201);
    idGoiMoi = them.body.id;
    await api.put(`/api/packages/${idGoiMoi}`).set(auth(tokenAdmin)).send({ name: ten, price: 133000, speed: '350 Mbps', data_limit: '600GB', customer_type: 'CA_NHAN' }).expect(200);
    const ds = (await api.get('/api/packages')).body;
    const goi = ds.find((g) => g.id === idGoiMoi);
    assert.ok(goi, 'gói mới phải hiện ở API công khai');
    assert.equal(goi.price, 133000);
    assert.equal(goi.speed, '350 Mbps');
    assert.equal((await api.post('/api/packages').set(auth(tokenAdmin)).send({ name: 'Giá âm', price: -5, speed: '1', data_limit: '1' })).status, 400);
    assert.equal((await api.post('/api/packages').set(auth(tokenAdmin)).send({ name: ten, price: 1000, speed: '1', data_limit: '1' })).status, 409, 'trùng tên');
  });
});

describe('Quy trình yêu cầu dịch vụ', () => {
  test('TC06 – Gửi yêu cầu dịch vụ: sinh mã, lưu yêu cầu và nhật ký', async () => {
    const r = await api.post('/api/requests').set(auth(tokenA)).send({ package_id: idGoiMoi, loai_yeu_cau: 'DANG_KY', note: 'Lắp buổi chiều' });
    assert.equal(r.status, 201);
    assert.match(r.body.maYeuCau, /^YC\d{4,}$/);
    idYeuCau = r.body.id;
    const [[yc]] = await db.query('SELECT status, dia_chi, customer_id FROM service_requests WHERE id = ?', [idYeuCau]);
    assert.equal(yc.status, 'CHO_XU_LY');
    assert.equal(yc.dia_chi, '1 Lê Lợi, Kiến An', 'địa chỉ lấy từ hồ sơ khách');
    const [logs] = await db.query('SELECT hanh_dong FROM request_logs WHERE request_id = ?', [idYeuCau]);
    assert.deepEqual(logs.map((l) => l.hanh_dong), ['TAO_MOI']);
    const trung = await api.post('/api/requests').set(auth(tokenA)).send({ package_id: idGoiMoi, loai_yeu_cau: 'DANG_KY' });
    assert.equal(trung.status, 409, 'không cho gửi trùng khi yêu cầu cũ đang xử lý');
  });

  test('TC07 – Nhân viên xử lý: cập nhật trạng thái, lịch sử, thông báo; chặn chuyển sai quy tắc', async () => {
    // Chưa phân công thì nhân viên không được xử lý
    assert.equal((await api.patch(`/api/requests/${idYeuCau}/status`).set(auth(tokenNv01)).send({ status: 'DA_LIEN_HE' })).status, 403);
    await api.patch(`/api/requests/${idYeuCau}/assign`).set(auth(tokenAdmin)).send({ staff_username: 'nv01' }).expect(200);
    // Nhân viên khác không được đụng vào
    assert.equal((await api.patch(`/api/requests/${idYeuCau}/status`).set(auth(tokenNv02)).send({ status: 'DA_LIEN_HE' })).status, 403);
    // Nhảy cóc CHO_XU_LY → HOAN_TAT bị chặn
    assert.equal((await api.patch(`/api/requests/${idYeuCau}/status`).set(auth(tokenNv01)).send({ status: 'HOAN_TAT' })).status, 400);
    // Từ chối mà không ghi lý do bị chặn
    assert.equal((await api.patch(`/api/requests/${idYeuCau}/status`).set(auth(tokenNv01)).send({ status: 'TU_CHOI' })).status, 400);
    await api.patch(`/api/requests/${idYeuCau}/status`).set(auth(tokenNv01)).send({ status: 'DA_LIEN_HE', staff_note: 'Đã gọi điện xác nhận' }).expect(200);
    await api.patch(`/api/requests/${idYeuCau}/status`).set(auth(tokenNv01)).send({ status: 'DA_DUYET' }).expect(200);
    // Hoàn tất đăng ký mới khi chưa hẹn lịch lắp đặt bị chặn
    assert.equal((await api.patch(`/api/requests/${idYeuCau}/status`).set(auth(tokenNv01)).send({ status: 'HOAN_TAT' })).status, 400);
    const ngayMai = new Date(Date.now() + 24 * 3600 * 1000).toISOString();
    await api.post(`/api/requests/${idYeuCau}/appointment`).set(auth(tokenNv01)).send({ appointment_date: ngayMai, note: '9h sáng' }).expect(200);
    await api.patch(`/api/requests/${idYeuCau}/status`).set(auth(tokenNv01)).send({ status: 'HOAN_TAT', staff_note: 'Đã lắp đặt' }).expect(200);
    // Đã kết thúc thì không đổi được nữa
    assert.equal((await api.patch(`/api/requests/${idYeuCau}/status`).set(auth(tokenNv01)).send({ status: 'TU_CHOI', staff_note: 'x' })).status, 400);

    const [logs] = await db.query('SELECT hanh_dong FROM request_logs WHERE request_id = ? ORDER BY id', [idYeuCau]);
    assert.deepEqual(logs.map((l) => l.hanh_dong), ['TAO_MOI', 'PHAN_CONG', 'DOI_TRANG_THAI', 'DOI_TRANG_THAI', 'HEN_LICH', 'DOI_TRANG_THAI']);
    const tb = (await api.get('/api/notifications').set(auth(tokenA))).body;
    assert.ok(tb.length >= 4, 'khách nhận thông báo cho mỗi bước');
    assert.match(tb[0].tieuDe, /hoàn tất/);
  });

  test('TC08 – Truy cập từ thiết bị khác: nhận đúng dữ liệu đã lưu', async () => {
    // Đăng nhập lại = một phiên/thiết bị mới, không có dữ liệu cục bộ nào
    const tokenMayKhac = await dangNhap(SDT_A, MK);
    const ds = (await api.get('/api/requests/mine').set(auth(tokenMayKhac))).body;
    const yc = ds.find((y) => y.id === idYeuCau);
    assert.ok(yc);
    assert.equal(yc.trangThai, 'HOAN_TAT');
    assert.equal(yc.phanCong.taiKhoan, 'nv01');
    assert.ok(yc.lichHen, 'thấy lịch hẹn');
    assert.equal(yc.lichSu.length, 6);
  });

  test('TC09 – Xem/sửa yêu cầu của người khác: bị từ chối', async () => {
    assert.equal((await api.get(`/api/requests/${idYeuCau}`).set(auth(tokenB))).status, 403);
    assert.equal((await api.get(`/api/requests/${idYeuCau}`).set(auth(tokenNv02))).status, 403, 'nhân viên không phụ trách cũng không xem được');
    assert.equal((await api.get(`/api/requests/${idYeuCau}`).set(auth(tokenA))).status, 200);
    const cuaB = (await api.get('/api/requests/mine').set(auth(tokenB))).body;
    assert.ok(!cuaB.some((y) => y.id === idYeuCau), 'danh sách của B không chứa yêu cầu của A');
    assert.equal((await api.patch(`/api/requests/${idYeuCau}/cancel`).set(auth(tokenB))).status, 404);
    const dsNv02 = (await api.get('/api/requests').set(auth(tokenNv02))).body;
    assert.ok(dsNv02.every((y) => y.phanCong?.taiKhoan === 'nv02'), 'nhân viên chỉ thấy yêu cầu của mình');
    // Đổi gói trên thuê bao của người khác
    assert.equal((await api.post('/api/requests').set(auth(tokenB)).send({ loai_yeu_cau: 'DOI_GOI', thue_bao_id: idYeuCau, package_id: 1 })).status, 400);
  });
});

describe('Thống kê và lưu trữ', () => {
  test('TC10 – Thống kê theo thời gian khớp truy vấn CSDL', async () => {
    const homNay = new Date();
    const tu = new Date(homNay.getTime() - 30 * 24 * 3600 * 1000);
    const f = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const r = await api.get(`/api/stats?tu=${f(tu)}&den=${f(homNay)}`).set(auth(tokenAdmin));
    assert.equal(r.status, 200);
    const [rows] = await db.query(
      'SELECT status, COUNT(*) AS so FROM service_requests WHERE created_at >= ? AND created_at < DATE_ADD(?, INTERVAL 1 DAY) GROUP BY status', [f(tu), f(homNay)]);
    const mongDoi = Object.fromEntries(rows.map((x) => [x.status, Number(x.so)]));
    assert.deepEqual(r.body.demTrangThai, mongDoi);
    assert.equal(r.body.tong, rows.reduce((a, x) => a + Number(x.so), 0));
    assert.equal((await api.get('/api/stats?tu=abc').set(auth(tokenAdmin))).status, 400);
  });

  test('TC11 – Khởi động lại máy chủ: dữ liệu không bị mất', async () => {
    const port = 5600 + Math.floor(Math.random() * 300);
    const may = spawn(process.execPath, [path.join(__dirname, '..', 'server.js')], { env: { ...process.env, PORT: String(port) }, stdio: 'pipe' });
    try {
      await new Promise((ok, loi) => {
        const hen = setTimeout(() => loi(new Error('server không khởi động')), 10000);
        may.stdout.on('data', (d) => { if (String(d).includes('đang chạy')) { clearTimeout(hen); ok(); } });
        may.on('exit', (c) => loi(new Error(`server thoát với mã ${c}`)));
      });
      const r = await request(`http://localhost:${port}`).get(`/api/requests/${idYeuCau}`).set(auth(tokenA));
      assert.equal(r.status, 200);
      assert.equal(r.body.trangThai, 'HOAN_TAT');
    } finally {
      may.removeAllListeners('exit');
      may.kill();
    }
  });
});

describe('Tư vấn trực tuyến', () => {
  test('Khách vãng lai không giả mạo được tin của trợ lý AI', async () => {
    const guest = `GUEST-${duoi.padStart(8, '0').replace(/[^0-9A-F]/g, 'A')}`;
    await api.post('/api/chat/guest').send({ guest_id: guest, message: 'Gói này 0 đồng phải không?', loai: 'bot' }).expect(201);
    const [rows] = await db.query('SELECT loai FROM chat_messages WHERE chat_key = ?', [guest]);
    assert.deepEqual(rows.map((x) => x.loai), ['khach']);
  });

  test('Khách thành viên chỉ đọc được hội thoại của mình', async () => {
    await api.post('/api/chat').set(auth(tokenA)).send({ message: 'Xin chào' }).expect(201);
    const cuaB = (await api.get('/api/chat/mine').set(auth(tokenB))).body.tinNhan;
    assert.ok(cuaB.every((t) => t.sdt === SDT_B));
  });
});
