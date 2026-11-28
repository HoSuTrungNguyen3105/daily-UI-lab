import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { SAKUGA_PREVIEWS } from './sakuga-previews';
import type { UiComponent } from './types';

// Live preview implementations. Keys match UiComponent.previewKey.
// Previews render inside a sandboxed stage (CSS scoped under .pv) so they
// never execute generated code in the main app (docs/TASKS.md §4.7).

function MagneticButton() {
  const ref = useRef<HTMLButtonElement>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  return (
    <button ref={ref} className="pv-magnetic"
      onMouseMove={(e) => { const r = ref.current!.getBoundingClientRect(); setPos({ x: (e.clientX - r.left - r.width / 2) * 0.35, y: (e.clientY - r.top - r.height / 2) * 0.35 }); }}
      onMouseLeave={() => setPos({ x: 0, y: 0 })}
      style={{ transform: `translate(${pos.x}px, ${pos.y}px)` }}>
      Bắt đầu ngay
    </button>
  );
}

function GlassStatCard() {
  const ref = useRef<HTMLDivElement>(null);
  const [t, setT] = useState({ rx: 0, ry: 0 });
  const [n, setN] = useState(0);
  useEffect(() => { const id = setInterval(() => setN((v) => (v >= 24800 ? v : v + 620)), 30); return () => clearInterval(id); }, []);
  return (
    <div className="pv-glass-wrap">
      <div ref={ref} className="pv-glass"
        onMouseMove={(e) => { const r = ref.current!.getBoundingClientRect(); setT({ rx: -((e.clientY - r.top) / r.height - 0.5) * 14, ry: ((e.clientX - r.left) / r.width - 0.5) * 14 }); }}
        onMouseLeave={() => setT({ rx: 0, ry: 0 })}
        style={{ transform: `perspective(700px) rotateX(${t.rx}deg) rotateY(${t.ry}deg)` }}>
        <span>Doanh thu hôm nay</span><strong>{n.toLocaleString('vi-VN')}₫</strong><em>+12.4% so với hôm qua</em>
      </div>
    </div>
  );
}

function LiquidLoader() {
  const [p, setP] = useState(0);
  useEffect(() => { const id = setInterval(() => setP((v) => (v >= 100 ? 0 : v + 1)), 60); return () => clearInterval(id); }, []);
  return (
    <div className="pv-liquid" role="progressbar" aria-valuenow={p}>
      <div className="pv-liquid__blob pv-liquid__blob--a" /><div className="pv-liquid__blob pv-liquid__blob--b" /><span>{p}%</span>
    </div>
  );
}

function AuroraHero() {
  return (
    <section className="pv-aurora"><div className="pv-aurora__band pv-aurora__band--1" /><div className="pv-aurora__band pv-aurora__band--2" /><div className="pv-aurora__band pv-aurora__band--3" />
      <h3>Xây UI đẹp hơn mỗi ngày</h3><p>Một component mới, sẵn sàng dùng, mỗi sáng.</p>
    </section>
  );
}

function PricingToggle() {
  const [year, setYear] = useState(false);
  return (
    <div className="pv-pricing">
      <h4>Gói Pro</h4>
      <button onClick={() => setYear(!year)} aria-pressed={year}>{year ? 'Theo năm · −20%' : 'Theo tháng'}</button>
      <p className="pv-pricing__price">{(year ? 949000 : 99000).toLocaleString('vi-VN')}₫<small>/{year ? 'năm' : 'tháng'}</small></p>
      <ul><li>Không giới hạn component</li><li>AI Generator ưu tiên</li><li>Hỗ trợ 24/7</li></ul>
    </div>
  );
}

function ToastStack() {
  const [toasts, setToasts] = useState<{ id: number; title: string; tone: string }[]>([]);
  const idRef = useRef(0);
  const push = useCallback((tone: string) => {
    const id = ++idRef.current;
    const titles: Record<string, string> = { success: 'Đã lưu thay đổi', info: 'Có bản cập nhật mới', warning: 'Sắp hết hạn dùng thử' };
    setToasts((t) => [...t.slice(-2), { id, title: titles[tone], tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4000);
  }, []);
  return (
    <div className="pv-toast-stage">
      <div className="pv-toast-btns"><button onClick={() => push('success')}>Thành công</button><button onClick={() => push('info')}>Thông tin</button><button onClick={() => push('warning')}>Cảnh báo</button></div>
      <div className="pv-toast-stack">{toasts.map((t) => <div key={t.id} className={`pv-toast pv-toast--${t.tone}`}>{t.title}</div>)}</div>
    </div>
  );
}

function SparklineStat() {
  const data = [12, 19, 15, 24, 21, 30, 28, 36];
  const max = Math.max(...data); const min = Math.min(...data);
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * 100},${36 - ((v - min) / (max - min || 1)) * 30}`).join(' ');
  const area = `0,40 ${pts} 100,40`;
  return (
    <div className="pv-spark"><span>Người dùng mới</span><strong>1.284</strong>
      <svg viewBox="0 0 100 40" preserveAspectRatio="none"><polygon points={area} fill="rgba(109,92,255,.25)" /><polyline points={pts} fill="none" stroke="#6d5cff" strokeWidth="2" /></svg>
      <em>+18% tuần này</em>
    </div>
  );
}

const CMD_ITEMS = [
  { id: '1', title: 'Mở Component Gallery', group: 'Điều hướng' }, { id: '2', title: 'Tạo component bằng AI', group: 'Hành động' },
  { id: '3', title: 'Xem lịch sử tạo', group: 'Điều hướng' }, { id: '4', title: 'Bật tạo tự động hằng ngày', group: 'Hành động' },
  { id: '5', title: 'Mở Playground', group: 'Điều hướng' }, { id: '6', title: 'Sao chép mã nguồn', group: 'Hành động' },
];
function CommandSearch() {
  const [q, setQ] = useState(''); const [active, setActive] = useState(0); const [picked, setPicked] = useState('');
  const results = useMemo(() => CMD_ITEMS.filter((i) => i.title.toLowerCase().includes(q.toLowerCase())), [q]);
  return (
    <div className="pv-cmdk">
      <input value={q} placeholder="Tìm lệnh hoặc trang…" onChange={(e) => { setQ(e.target.value); setActive(0); }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, results.length - 1)); }
          if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
          if (e.key === 'Enter' && results[active]) setPicked(results[active].title);
        }} />
      <ul>{results.map((r, i) => <li key={r.id} className={i === active ? 'on' : ''} onMouseEnter={() => setActive(i)} onClick={() => setPicked(r.title)}><span>{r.title}</span><small>{r.group}</small></li>)}</ul>
      {picked && <p className="pv-cmdk__picked">Đã chọn: {picked}</p>}
    </div>
  );
}

function ProfileHover() {
  return (
    <article className="pv-profile"><div className="pv-profile__cover" /><div className="pv-profile__avatar">M</div>
      <h4>Minh Anh</h4><p>UI Designer · Hà Nội</p>
      <div className="pv-profile__actions"><button>Kết nối</button><button className="ghost">Nhắn tin</button></div>
    </article>
  );
}

// --- Generator template previews (parameterised by previewConfig) ---
function TiltCard({ c }: { c: UiComponent }) {
  const ref = useRef<HTMLDivElement>(null);
  const [t, setT] = useState({ rx: 0, ry: 0 });
  const accent = c.previewConfig?.accent ?? '#6d5cff';
  return (
    <div ref={ref} className="pv-gen-tilt" style={{ borderColor: accent }}
      onMouseMove={(e) => { const r = ref.current!.getBoundingClientRect(); setT({ rx: -((e.clientY - r.top) / r.height - 0.5) * 16, ry: ((e.clientX - r.left) / r.width - 0.5) * 16 }); }}
      onMouseLeave={() => setT({ rx: 0, ry: 0 })}>
      <div className="pv-gen-tilt__inner" style={{ transform: `perspective(700px) rotateX(${t.rx}deg) rotateY(${t.ry}deg)`, background: `linear-gradient(135deg, ${accent}33, transparent)` }}>
        <span style={{ color: accent }}>{c.category}</span><strong>{c.previewConfig?.label ?? c.name}</strong><p>{c.previewConfig?.value ?? 'Di chuột để nghiêng thẻ'}</p>
      </div>
    </div>
  );
}

function GlowButton({ c }: { c: UiComponent }) {
  const accent = c.previewConfig?.accent ?? '#0ea5e9';
  return <button className="pv-gen-glow" style={{ background: accent, boxShadow: `0 0 32px ${accent}88` }}>{c.previewConfig?.label ?? c.name}</button>;
}

function ProgressRing({ c }: { c: UiComponent }) {
  const accent = c.previewConfig?.accent ?? '#22c55e';
  const [v, setV] = useState(20);
  useEffect(() => { const id = setInterval(() => setV((x) => (x >= 92 ? 20 : x + 2)), 90); return () => clearInterval(id); }, []);
  const r = 52; const circ = 2 * Math.PI * r;
  return (
    <div className="pv-gen-ring">
      <svg width="140" height="140"><circle cx="70" cy="70" r={r} className="pv-gen-ring__bg" />
        <circle cx="70" cy="70" r={r} stroke={accent} strokeDasharray={circ} strokeDashoffset={circ - (circ * v) / 100} className="pv-gen-ring__fg" /></svg>
      <strong>{v}%</strong><span>{c.previewConfig?.label ?? c.name}</span>
    </div>
  );
}

export function ComponentPreview({ component, large }: { component: UiComponent; large?: boolean }) {
  const k = component.previewKey;
  const SakugaPreview = SAKUGA_PREVIEWS[k];
  return (
    <div className={`pv ${large ? 'pv--large' : ''}`} aria-label={`Xem trước ${component.name}`}>
      {SakugaPreview && <SakugaPreview />}
      {k === 'magnetic-button' && <MagneticButton />}
      {k === 'glass-stat-card' && <GlassStatCard />}
      {k === 'liquid-loader' && <LiquidLoader />}
      {k === 'aurora-hero' && <AuroraHero />}
      {k === 'pricing-toggle' && <PricingToggle />}
      {k === 'toast-stack' && <ToastStack />}
      {k === 'sparkline-stat' && <SparklineStat />}
      {k === 'command-search' && <CommandSearch />}
      {k === 'profile-hover' && <ProfileHover />}
      {k === 'gen-tilt-card' && <TiltCard c={component} />}
      {k === 'gen-glow-button' && <GlowButton c={component} />}
      {k === 'gen-progress-ring' && <ProgressRing c={component} />}
      {!SakugaPreview && !['magnetic-button','glass-stat-card','liquid-loader','aurora-hero','pricing-toggle','toast-stack','sparkline-stat','command-search','profile-hover','gen-tilt-card','gen-glow-button','gen-progress-ring'].includes(k) && (
        <div className="pv-unknown">Chưa có bản xem trước trực tiếp cho “{k}”. Xem mã nguồn ở tab Code.</div>
      )}
    </div>
  );
}
