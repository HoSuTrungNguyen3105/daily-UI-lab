import { FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import { errMsg } from '../lib/api';

const MOCK_ACCOUNTS: { email: string; password: string; role: string; name: string }[] = [
  { email: 'admin@presale.ai', password: '123456', role: 'ADMIN', name: 'Admin' },
  { email: 'manager@presale.ai', password: '123456', role: 'MANAGER', name: 'Manager' },
  { email: 'sales@presale.ai', password: '123456', role: 'SALES', name: 'Sales' },
  { email: 'analyst@presale.ai', password: '123456', role: 'ANALYST', name: 'Analyst' },
  { email: 'architect@presale.ai', password: '123456', role: 'ARCHITECT', name: 'Architect' },
];

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    try { await login(email, password); nav('/'); } catch (err) { setError((err as Error).message || errMsg(err)); }
  };
  const fill = (a: typeof MOCK_ACCOUNTS[number]) => { setEmail(a.email); setPassword(a.password); };
  return (
    <form className="login" onSubmit={submit}>
      <h1>Đăng nhập Presale AI</h1>
      <label>Email<input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
      <label>Mật khẩu<input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} /></label>
      {error && <p className="error">{error}</p>}
      <button>Đăng nhập</button>
      <section className="mock-accounts">
        <h3>Tài khoản demo</h3>
        {MOCK_ACCOUNTS.map((a) => (
          <button key={a.email} type="button" onClick={() => fill(a)} className="mock-btn">
            {a.name} ({a.role}) - {a.email}
          </button>
        ))}
        <p className="muted">Mật khẩu mặc định: 123456</p>
      </section>
    </form>
  );
}
