import { Navigate } from 'react-router-dom';
import { ReactNode } from 'react';
import { useAuth } from '../lib/auth';
import { can, Permission } from '../lib/rbac';

export function Protected({ permission, children }: { permission?: Permission; children: ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <p className="muted pad">Đang tải…</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (permission && !can(user.role, permission)) return <p className="pad">Bạn không có quyền truy cập mục này.</p>;
  return <>{children}</>;
}
