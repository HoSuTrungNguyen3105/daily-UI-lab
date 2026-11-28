export type Role = 'ADMIN' | 'MANAGER' | 'SALES' | 'ANALYST' | 'ARCHITECT';
export type Permission =
  | 'lead:write' | 'project:write' | 'ai:run' | 'estimate:edit'
  | 'approval:decide' | 'workflow:view' | 'audit:view';

// Chỉ để ẩn/hiện giao diện. Backend (NestJS guards) mới là nơi quyết định quyền thật.
const MAP: Record<Role, Permission[]> = {
  ADMIN: ['lead:write', 'project:write', 'ai:run', 'estimate:edit', 'approval:decide', 'workflow:view', 'audit:view'],
  MANAGER: ['lead:write', 'project:write', 'estimate:edit', 'approval:decide', 'workflow:view', 'audit:view'],
  SALES: ['lead:write', 'project:write'],
  ANALYST: ['project:write', 'ai:run', 'estimate:edit'],
  ARCHITECT: ['ai:run', 'estimate:edit'],
};
export const can = (role: Role | undefined, p: Permission): boolean => !!role && MAP[role].includes(p);
