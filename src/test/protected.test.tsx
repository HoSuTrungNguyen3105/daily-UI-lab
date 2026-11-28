import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AuthContext } from '../lib/auth';
import { Protected } from '../components/Protected';
import type { User } from '../lib/types';

const view = (user: User | null, perm?: 'approval:decide') =>
  render(
    <AuthContext.Provider value={{ user, loading: false, login: async () => {}, logout: () => {} }}>
      <MemoryRouter initialEntries={['/x']}>
        <Routes>
          <Route path="/login" element={<p>trang đăng nhập</p>} />
          <Route path="/x" element={<Protected permission={perm}><p>nội dung kín</p></Protected>} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  );
const u = (role: User['role']): User => ({ id: '1', email: 'a@b.c', name: 'A', role });

describe('Protected', () => {
  it('chuyển về /login khi chưa đăng nhập', () => { view(null); expect(screen.getByText('trang đăng nhập')).toBeTruthy(); });
  it('chặn khi thiếu quyền', () => { view(u('SALES'), 'approval:decide'); expect(screen.queryByText('nội dung kín')).toBeNull(); });
  it('cho vào khi đủ quyền', () => { view(u('MANAGER'), 'approval:decide'); expect(screen.getByText('nội dung kín')).toBeTruthy(); });
});
