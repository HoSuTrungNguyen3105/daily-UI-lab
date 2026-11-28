import { describe, expect, it } from 'vitest';
import { can } from '../lib/rbac';

describe('RBAC (giao diện)', () => {
  it('chỉ ADMIN và MANAGER được phê duyệt', () => {
    expect(can('ADMIN', 'approval:decide')).toBe(true);
    expect(can('MANAGER', 'approval:decide')).toBe(true);
    for (const r of ['SALES', 'ANALYST', 'ARCHITECT'] as const) expect(can(r, 'approval:decide')).toBe(false);
  });
  it('SALES không chạy được AI agent, ANALYST thì được', () => {
    expect(can('SALES', 'ai:run')).toBe(false);
    expect(can('ANALYST', 'ai:run')).toBe(true);
  });
  it('chưa đăng nhập thì không có quyền gì', () => { expect(can(undefined, 'lead:write')).toBe(false); });
});
