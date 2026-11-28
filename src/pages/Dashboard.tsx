import { useQuery } from '@tanstack/react-query';
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { get } from '../lib/api';
import { STATUS_LABEL, ProjectStatus } from '../lib/types';

interface Overview {
  totals: { projects: number; leads: number; pendingApprovals: number; approvalRate: number };
  byStatus: { status: ProjectStatus; count: number }[];
  monthly: { month: string; created: number; approved: number }[];
}
export default function Dashboard() {
  const { data, isLoading, error } = useQuery({ queryKey: ['overview'], queryFn: () => get<Overview>('/analytics/overview') });
  if (isLoading) return <p className="muted">Đang tải số liệu…</p>;
  if (error || !data) return <p className="error">Không tải được số liệu. Kiểm tra backend đã chạy chưa.</p>;
  const t = data.totals;
  return (
    <>
      <h2>Tổng quan</h2>
      <div className="stats">
        <div><b>{t.projects}</b>dự án</div><div><b>{t.leads}</b>lead</div>
        <div><b>{t.pendingApprovals}</b>chờ duyệt</div><div><b>{Math.round(t.approvalRate * 100)}%</b>tỷ lệ được duyệt</div>
      </div>
      <h3>Dự án theo trạng thái</h3>
      <div className="chart"><ResponsiveContainer><BarChart data={data.byStatus.map((s) => ({ ...s, name: STATUS_LABEL[s.status] }))}>
        <CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" fontSize={12} /><YAxis allowDecimals={false} /><Tooltip />
        <Bar dataKey="count" name="Số dự án" fill="#0f766e" /></BarChart></ResponsiveContainer></div>
      <h3>Theo tháng</h3>
      <div className="chart"><ResponsiveContainer><LineChart data={data.monthly}>
        <CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="month" /><YAxis allowDecimals={false} /><Tooltip />
        <Line dataKey="created" name="Tạo mới" stroke="#14202b" /><Line dataKey="approved" name="Được duyệt" stroke="#b45309" /></LineChart></ResponsiveContainer></div>
    </>
  );
}
