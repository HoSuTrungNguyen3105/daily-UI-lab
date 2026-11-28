import { NavLink, Outlet } from 'react-router-dom';
import { useLabState } from '../lib/lab/store';

const NAV = [
  { to: '/daily-ui-lab', label: 'Khám phá', icon: '✦', end: true },
  { to: '/daily-ui-lab/daily', label: 'Sáng tạo hằng ngày', icon: '☀' },
  { to: '/daily-ui-lab/gallery', label: 'Thư viện component', icon: '▦' },
  { to: '/daily-ui-lab/generator', label: 'AI Generator', icon: '✧' },
  { to: '/daily-ui-lab/playground', label: 'Playground', icon: '▶' },
  { to: '/daily-ui-lab/favorites', label: 'Yêu thích', icon: '♥' },
  { to: '/daily-ui-lab/history', label: 'Lịch sử tạo', icon: '↺' },
  { to: '/daily-ui-lab/automation', label: 'Tự động hóa', icon: '⚙' },
  { to: '/daily-ui-lab/settings', label: 'Cài đặt', icon: '☰' },
];

export function Layout() {
  const s = useLabState();
  const pending = s.generated.filter((c) => c.status === 'pending_review').length;
  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand__mark">◐</span>
          <div><strong>Daily UI Lab</strong><small>AI Creative Component Studio</small></div>
        </div>
        <nav className="nav" aria-label="Điều hướng chính">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => `nav__item ${isActive ? 'on' : ''}`}>
              <span className="nav__icon" aria-hidden>{n.icon}</span>{n.label}
              {n.to.endsWith('/daily') && pending > 0 && <span className="nav__badge">{pending} chờ duyệt</span>}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar__foot">
          <p>{s.settings.dailyEnabled ? `Tạo tự động: bật · ${s.settings.schedule} hằng ngày` : 'Tạo tự động: đang tắt'}</p>
          <p className="muted">{s.settings.apiBaseUrl ? 'Backend: đã cấu hình địa chỉ' : 'Backend: chưa kết nối — dữ liệu cục bộ'}</p>
        </div>
      </aside>
      <main className="main"><Outlet /></main>
    </div>
  );
}
