import axios from 'axios';
export const TOKEN_KEY = 'presale.token';
export const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' });
api.interceptors.request.use((c) => {
  const t = localStorage.getItem(TOKEN_KEY);
  if (t) c.headers.Authorization = `Bearer ${t}`;
  return c;
});
api.interceptors.response.use((r) => r, (e) => {
  if (e.response?.status === 401 && !location.pathname.startsWith('/login')) {
    localStorage.removeItem(TOKEN_KEY);
    location.assign('/login');
  }
  return Promise.reject(e);
});
export const get = <T,>(url: string, params?: object) => api.get<T>(url, { params }).then((r) => r.data);
export const errMsg = (e: unknown): string => {
  const d = (e as { response?: { data?: { message?: string | string[] } } })?.response?.data?.message;
  return Array.isArray(d) ? d.join('; ') : d || 'Có lỗi xảy ra, vui lòng thử lại.';
};
export const fmtMoney = (m?: { amount: number; currency: string }) =>
  m ? new Intl.NumberFormat('vi-VN', { style: 'currency', currency: m.currency, maximumFractionDigits: 0 }).format(m.amount) : '—';
export const fmtDate = (s: string) => new Date(s).toLocaleString('vi-VN');
