import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import { can, Permission } from '../lib/rbac';

const NAV: { to: string; label: string; perm?: Permission }[] = [
  { to: '/', label: 'Tổng quan' },
  { to: '/leads', label: 'Khách hàng & Lead' },
  { to: '/projects', label: 'Dự án' },
  { to: '/approvals', label: 'Trung tâm phê duyệt' },
  { to: '/workflows', label: 'Workflow n8n', perm: 'workflow:view' },
  { to: '/audit', label: 'Nhật ký hoạt động', perm: 'audit:view' },
];
export function Layout() {
  const { user, logout } = useAuth();
  return (
    <div className="shell">
      <aside>
        <h1>Presale AI</h1>
        <nav>
          {NAV.filter((n) => !n.perm || can(user?.role, n.perm)).map((n) => (
            <NavLink key={n.to} to={n.to} end={n.to === '/'}>{n.label}</NavLink>
          ))}
        </nav>
        <div className="me">
          <div>{user?.name}</div><div className="muted">{user?.role}</div>
          <button className="link" onClick={logout}>Đăng xuất</button>
        </div>
      </aside>
      <main><Outlet /></main>
    </div>
  );
}
