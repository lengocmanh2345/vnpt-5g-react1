import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import AdminLayout from '../../components/AdminLayout';
import { Bar, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { DANH_SACH_TRANG_THAI, LOAI_YEU_CAU } from '../../utils/yeuCau';
import { goiApi, layUser, layToken } from '../../utils/api';
import BoLocNgay from '../../components/BoLocNgay';

// Đăng ký các thành phần của Chart.js
ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend);

// Màu cột theo mã trạng thái trong database
const MAU_TRANG_THAI = {
  CHO_XU_LY: '#eab308',
  DA_LIEN_HE: '#3b82f6',
  DA_DUYET: '#14b8a6',
  CAN_BO_SUNG: '#f97316',
  HOAN_TAT: '#22c55e',
  TU_CHOI: '#ef4444',
  DA_HUY: '#94a3b8',
};

const MAU_GOI = [
  '#005baa', '#f37021', '#00b8d4', '#a855f7', '#ec4899',
  '#22c55e', '#eab308', '#ef4444', '#6366f1', '#14b8a6',
];

export default function DashboardPage() {
  const [ngayLoc, setNgayLoc] = useState({ tu: '', den: '' });
  const [stats, setStats] = useState(null);
  const [loi, setLoi] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    if (!layToken() || layUser()?.role !== 'admin') navigate('/admin/login');
  }, [navigate]);

  // Số liệu do máy chủ tính bằng truy vấn GROUP BY trên MySQL (API /stats), làm mới mỗi 10 giây
  useEffect(() => {
    let huy = false;
    const qs = new URLSearchParams(Object.entries({ tu: ngayLoc.tu, den: ngayLoc.den }).filter(([, v]) => v)).toString();
    const tai = () => goiApi(`/stats${qs ? `?${qs}` : ''}`)
      .then((d) => { if (!huy) { setStats(d); setLoi(''); } })
      .catch((e) => { if (!huy) setLoi(e.message); });
    tai();
    const hen = setInterval(tai, 10000);
    return () => { huy = true; clearInterval(hen); };
  }, [ngayLoc.tu, ngayLoc.den]);

  if (!stats) {
    return <AdminLayout><div className="p-8 text-center">{loi || 'Đang tải dữ liệu...'}</div></AdminLayout>;
  }

  const the = [
    { nhan: 'Tổng yêu cầu', giaTri: stats.tong, mau: 'border-vnpt-blue', to: '/admin/quan-ly-yeu-cau' },
    { nhan: 'Đơn chưa phân công', giaTri: stats.chuaPhanCong, mau: 'border-yellow-500', to: '/admin/quan-ly-yeu-cau' },
    { nhan: 'Chat chờ nhân viên', giaTri: stats.chatCho, mau: 'border-red-500', to: '/admin/quan-ly-tu-van' },
    { nhan: 'Đã hoàn tất', giaTri: stats.demTrangThai.HOAN_TAT || 0, mau: 'border-green-500' },
  ];

  const barChartData = {
    labels: DANH_SACH_TRANG_THAI.map((t) => t.text),
    datasets: [
      {
        label: 'Số lượng yêu cầu',
        data: DANH_SACH_TRANG_THAI.map((t) => stats.demTrangThai[t.ma] || 0),
        backgroundColor: DANH_SACH_TRANG_THAI.map((t) => MAU_TRANG_THAI[t.ma]),
        borderRadius: 8,
      },
    ],
  };

  const doughnutData = {
    labels: stats.goiCuoc.map(([ten]) => ten),
    datasets: [
      {
        label: 'Số yêu cầu',
        data: stats.goiCuoc.map(([, so]) => so),
        backgroundColor: stats.goiCuoc.map((_, i) => MAU_GOI[i % MAU_GOI.length]),
        borderWidth: 1,
      },
    ],
  };

  return (
    <AdminLayout>
      <h1 className="text-3xl font-bold text-gray-800 mb-4">Tổng Quan Hệ Thống</h1>

      <div className="mb-8">
        <BoLocNgay tu={ngayLoc.tu} den={ngayLoc.den} onChange={setNgayLoc} />
        {(ngayLoc.tu || ngayLoc.den) && (
          <p className="text-xs text-gray-500 mt-2">
            Đang thống kê các yêu cầu tạo {ngayLoc.tu ? `từ ${ngayLoc.tu.split('-').reverse().join('/')}` : ''}{ngayLoc.den ? ` đến ${ngayLoc.den.split('-').reverse().join('/')}` : ''}.
          </p>
        )}
      </div>

      {/* Thẻ thống kê */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        {the.map((t) => {
          const noiDung = (
            <>
              <p className="text-gray-500 font-medium mb-1">{t.nhan}</p>
              <p className="text-4xl font-extrabold text-gray-800">{t.giaTri}</p>
              {t.phu && <p className="text-xs text-gray-400 mt-1">{t.phu}</p>}
            </>
          );
          const lop = `bg-white p-6 rounded-2xl shadow-soft border-l-4 ${t.mau}`;
          return t.to
            ? <Link key={t.nhan} to={t.to} className={`${lop} hover:shadow-md`}>{noiDung}</Link>
            : <div key={t.nhan} className={lop}>{noiDung}</div>;
        })}
      </div>

      {/* Số yêu cầu theo loại */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {Object.entries(LOAI_YEU_CAU).map(([ma, loai]) => (
          <div key={ma} className="bg-white rounded-2xl shadow-soft p-4">
            <p className="text-sm text-gray-500">{loai.icon} {loai.ten}</p>
            <p className="text-2xl font-extrabold text-gray-800">{stats.demLoai[ma]}</p>
          </div>
        ))}
      </div>

      {/* Khu vực biểu đồ */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <div className="bg-white p-6 rounded-2xl shadow-soft">
          <h2 className="text-lg font-bold text-gray-700 mb-4">Trạng thái Yêu cầu</h2>
          <Bar data={barChartData} options={{ responsive: true, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { precision: 0 } } } }} />
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-soft">
          <h2 className="text-lg font-bold text-gray-700 mb-4">Tỷ lệ Yêu cầu theo Gói cước</h2>
          {stats.goiCuoc.length === 0 ? (
            <p className="text-center text-gray-400 mt-10">Chưa có dữ liệu</p>
          ) : (
            <>
              <div className="h-64 flex justify-center">
                <Doughnut data={doughnutData} options={{ responsive: true, maintainAspectRatio: false }} />
              </div>
              <h3 className="font-bold text-gray-700 mt-4 mb-2">Gói được yêu cầu nhiều nhất</h3>
              <ol className="list-decimal pl-5 text-sm text-gray-600">
                {stats.goiCuoc.slice(0, 3).map(([ten, so]) => <li key={ten}>{ten}: <strong>{so}</strong></li>)}
              </ol>
            </>
          )}
        </div>
      </div>

      {/* Số yêu cầu theo ngày (GROUP BY DATE(created_at)) */}
      <div className="bg-white p-6 rounded-2xl shadow-soft mb-8">
        <h2 className="text-lg font-bold text-gray-700 mb-4">Số yêu cầu theo ngày</h2>
        {stats.theoNgay.length === 0 ? (
          <p className="text-center text-gray-400">Chưa có dữ liệu</p>
        ) : (
          <Bar
            data={{
              labels: stats.theoNgay.map((d) => d.ngay.split('-').reverse().join('/')),
              datasets: [{ label: 'Yêu cầu', data: stats.theoNgay.map((d) => d.so), backgroundColor: '#005baa', borderRadius: 6 }],
            }}
            options={{ responsive: true, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { precision: 0 } } } }}
          />
        )}
      </div>

      {/* Hiệu quả nhân viên */}
      <div className="bg-white p-6 rounded-2xl shadow-soft overflow-x-auto">
        <h2 className="text-lg font-bold text-gray-700 mb-4">Thống kê theo Nhân viên</h2>
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="bg-gray-50 text-gray-500">
              {['Nhân viên', 'Đang xử lý', 'Hoàn tất', 'Từ chối'].map((c) => <th key={c} className="p-3">{c}</th>)}
            </tr>
          </thead>
          <tbody>
            {stats.nhanVien.map((nv) => (
              <tr key={nv.taiKhoan} className="border-t border-gray-100">
                <td className="p-3 font-semibold">{nv.hoTen}{nv.biKhoa && <span className="ml-2 text-xs text-red-500">(đã khóa)</span>}</td>
                <td className="p-3">{nv.dangXuLy}</td>
                <td className="p-3">{nv.hoanTat}</td>
                <td className="p-3">{nv.tuChoi}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminLayout>
  );
}