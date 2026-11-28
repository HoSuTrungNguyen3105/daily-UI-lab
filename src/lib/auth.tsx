import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
// import { api, TOKEN_KEY } from './api';
import type { User } from './types';

const TOKEN_KEY = 'presale.token';

// === MOCK DATA ===
const MOCK_USERS: (User & { password: string })[] = [
  { id: '1', email: 'admin@presale.ai', name: 'Admin', role: 'ADMIN', password: '123456' },
  { id: '2', email: 'manager@presale.ai', name: 'Manager', role: 'MANAGER', password: '123456' },
  { id: '3', email: 'sales@presale.ai', name: 'Sales', role: 'SALES', password: '123456' },
  { id: '4', email: 'analyst@presale.ai', name: 'Analyst', role: 'ANALYST', password: '123456' },
  { id: '5', email: 'architect@presale.ai', name: 'Architect', role: 'ARCHITECT', password: '123456' },
];

export interface AuthState { user: User | null; loading: boolean; login: (e: string, p: string) => Promise<void>; logout: () => void }
export const AuthContext = createContext<AuthState>({ user: null, loading: false, login: async () => {}, logout: () => {} });
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(!!localStorage.getItem(TOKEN_KEY));

  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) return;
    // === MOCK: khôi phục user từ localStorage ===
    const saved = localStorage.getItem('presale.user');
    if (saved) {
      try { setUser(JSON.parse(saved)); } catch { localStorage.removeItem(TOKEN_KEY); }
    }
    setLoading(false);
    // === END MOCK ===

    // === API THẬT (đã comment) ===
    // api.get<User>('/auth/me')
    //   .then((r) => setUser(r.data))
    //   .catch(() => localStorage.removeItem(TOKEN_KEY))
    //   .finally(() => setLoading(false));
  }, []);

  const login = async (email: string, password: string) => {
    // === MOCK: kiểm tra tài khoản mock ===
    const found = MOCK_USERS.find((u) => u.email === email && u.password === password);
    if (!found) throw new Error('Email hoặc mật khẩu không đúng');
    const { password: _pw, ...safeUser } = found;
    localStorage.setItem(TOKEN_KEY, 'mock-token');
    localStorage.setItem('presale.user', JSON.stringify(safeUser));
    setUser(safeUser);
    // === END MOCK ===

    // === API THẬT (đã comment) ===
    // const { data } = await api.post<{ accessToken: string; user: User }>('/auth/login', { email, password });
    // localStorage.setItem(TOKEN_KEY, data.accessToken);
    // setUser(data.user);
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem('presale.user');
    setUser(null);
  };

  return <AuthContext.Provider value={{ user, loading, login, logout }}>{children}</AuthContext.Provider>;
}