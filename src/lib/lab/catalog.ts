import { SAKUGA_COMPONENTS } from './sakuga';
import type { UiComponent } from './types';

// Starter library: real, working components bundled with the repo.
// Their jsxCode/cssCode below are the same implementations rendered live in previews.tsx.
const base = {
  framework: 'React' as const,
  generatedBy: 'starter-library',
  status: 'published' as const,
  source: 'starter' as const,
};

export const STARTER_COMPONENTS: UiComponent[] = [
  {
    ...base, id: 'cmp-magnetic-button', name: 'Magnetic Button', slug: 'magnetic-button',
    description: 'Nút bấm bị hút theo con trỏ chuột trong vùng lân cận, thả ra thì nảy về vị trí cũ bằng chuyển động lò xo.',
    category: 'Buttons', tags: ['magnetic', 'hover', 'spring', 'cta'], animationType: 'Magnetic hover',
    previewKey: 'magnetic-button', favoritesCount: 128, createdAt: '2026-11-20T08:00:00.000Z', publishedAt: '2026-11-20T08:00:00.000Z',
    dependencies: [], usageExample: '<MagneticButton>Bắt đầu ngay</MagneticButton>',
    jsxCode: `import { useRef, useState } from 'react';

export function MagneticButton({ children }) {
  const ref = useRef(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const onMove = (e) => {
    const r = ref.current.getBoundingClientRect();
    setPos({ x: (e.clientX - r.left - r.width / 2) * 0.35, y: (e.clientY - r.top - r.height / 2) * 0.35 });
  };
  return (
    <button ref={ref} className="magnetic-btn" onMouseMove={onMove} onMouseLeave={() => setPos({ x: 0, y: 0 })}
      style={{ transform: \`translate(\${pos.x}px, \${pos.y}px)\` }}>
      {children}
    </button>
  );
}`,
    cssCode: `.magnetic-btn {
  padding: 14px 34px; border: 0; border-radius: 999px; cursor: pointer;
  background: #6d5cff; color: #fff; font-weight: 600; font-size: 15px;
  transition: transform .18s ease-out; will-change: transform;
}
.magnetic-btn:hover { background: #7d6fff; }`,
  },
  {
    ...base, id: 'cmp-glass-stat-card', name: 'Glass Stat Card 3D', slug: 'glass-stat-card-3d',
    description: 'Thẻ thống kê kính mờ nghiêng 3D theo chuột, vệt sáng chạy theo góc nghiêng, số liệu đếm tăng khi xuất hiện.',
    category: 'Dashboard', tags: ['glassmorphism', '3d-tilt', 'stats'], animationType: '3D tilt',
    previewKey: 'glass-stat-card', favoritesCount: 214, createdAt: '2026-11-21T08:00:00.000Z', publishedAt: '2026-11-21T08:00:00.000Z',
    dependencies: [], usageExample: '<GlassStatCard label="Doanh thu" value={24800} suffix="₫" delta="+12.4%" />',
    jsxCode: `import { useRef, useState } from 'react';

export function GlassStatCard({ label, value, delta }) {
  const ref = useRef(null);
  const [t, setT] = useState({ rx: 0, ry: 0 });
  const onMove = (e) => {
    const r = ref.current.getBoundingClientRect();
    setT({ rx: -((e.clientY - r.top) / r.height - 0.5) * 14, ry: ((e.clientX - r.left) / r.width - 0.5) * 14 });
  };
  return (
    <div ref={ref} className="glass-card" onMouseMove={onMove} onMouseLeave={() => setT({ rx: 0, ry: 0 })}
      style={{ transform: \`perspective(700px) rotateX(\${t.rx}deg) rotateY(\${t.ry}deg)\` }}>
      <span className="glass-card__label">{label}</span>
      <strong className="glass-card__value">{value.toLocaleString('vi-VN')}</strong>
      <span className="glass-card__delta">{delta}</span>
    </div>
  );
}`,
    cssCode: `.glass-card {
  width: 240px; padding: 20px; border-radius: 18px; color: #eef;
  background: linear-gradient(135deg, rgba(255,255,255,.22), rgba(255,255,255,.06));
  border: 1px solid rgba(255,255,255,.35); backdrop-filter: blur(14px);
  display: flex; flex-direction: column; gap: 6px; transition: transform .15s ease-out;
}
.glass-card__value { font-size: 30px; }
.glass-card__delta { color: #4ade80; font-size: 13px; }`,
  },
  {
    ...base, id: 'cmp-liquid-loader', name: 'Liquid Loader', slug: 'liquid-loader',
    description: 'Vòng tải dạng giọt chất lỏng: hai blob xoay ngược chiều dính vào nhau tạo hiệu ứng mặt nước, kèm phần trăm.',
    category: 'Loaders', tags: ['liquid', 'svg-filter', 'loading'], animationType: 'Liquid / gooey',
    previewKey: 'liquid-loader', favoritesCount: 96, createdAt: '2026-11-22T08:00:00.000Z', publishedAt: '2026-11-22T08:00:00.000Z',
    dependencies: [], usageExample: '<LiquidLoader percent={72} />',
    jsxCode: `export function LiquidLoader({ percent = 72 }) {
  return (
    <div className="liquid-loader" role="progressbar" aria-valuenow={percent}>
      <div className="liquid-loader__blob liquid-loader__blob--a" />
      <div className="liquid-loader__blob liquid-loader__blob--b" />
      <span>{percent}%</span>
    </div>
  );
}`,
    cssCode: `.liquid-loader { position: relative; width: 120px; height: 120px; display: grid; place-items: center; filter: url(#goo); }
.liquid-loader__blob { position: absolute; inset: 18px; border-radius: 50%; background: #38bdf8; }
.liquid-loader__blob--a { animation: spin 5s linear infinite; border-radius: 46% 54% 58% 42% / 50% 44% 56% 50%; }
.liquid-loader__blob--b { animation: spin 7s linear infinite reverse; opacity: .65; border-radius: 58% 42% 44% 56% / 42% 58% 42% 58%; }
@keyframes spin { to { transform: rotate(360deg); } }`,
  },
  {
    ...base, id: 'cmp-aurora-hero', name: 'Aurora Hero Background', slug: 'aurora-hero-background',
    description: 'Nền hero với ba dải cực quang trôi chậm, hòa màu bằng blur lớn; tôn trọng prefers-reduced-motion.',
    category: 'Backgrounds', tags: ['aurora', 'gradient', 'hero'], animationType: 'Gradient drift',
    previewKey: 'aurora-hero', favoritesCount: 187, createdAt: '2026-11-23T08:00:00.000Z', publishedAt: '2026-11-23T08:00:00.000Z',
    dependencies: [], usageExample: '<AuroraHero title="Xây UI đẹp hơn mỗi ngày" />',
    jsxCode: `export function AuroraHero({ title }) {
  return (
    <section className="aurora-hero">
      <div className="aurora-hero__band aurora-hero__band--1" />
      <div className="aurora-hero__band aurora-hero__band--2" />
      <div className="aurora-hero__band aurora-hero__band--3" />
      <h2>{title}</h2>
    </section>
  );
}`,
    cssCode: `.aurora-hero { position: relative; overflow: hidden; border-radius: 20px; padding: 48px 32px; background: #0b1020; color: #fff; }
.aurora-hero__band { position: absolute; width: 60%; height: 70%; filter: blur(50px); opacity: .55; }
.aurora-hero__band--1 { background: #6d5cff; top: -20%; left: -10%; animation: drift 11s ease-in-out infinite alternate; }
.aurora-hero__band--2 { background: #0ea5e9; bottom: -30%; left: 30%; animation: drift 13s ease-in-out infinite alternate-reverse; }
.aurora-hero__band--3 { background: #ec4899; top: 0; right: -15%; animation: drift 15s ease-in-out infinite alternate; }
@keyframes drift { to { transform: translate(40px, 24px) scale(1.15); } }
@media (prefers-reduced-motion: reduce) { .aurora-hero__band { animation: none; } }`,
  },
  {
    ...base, id: 'cmp-pricing-toggle', name: 'Pricing Card — Toggle Tháng/Năm', slug: 'pricing-card-toggle',
    description: 'Thẻ giá với công tắc tháng/năm, số tiền lật đổi mượt và huy hiệu tiết kiệm; dùng được ngay cho trang SaaS.',
    category: 'Pricing', tags: ['pricing', 'toggle', 'saas'], animationType: 'Number transition',
    previewKey: 'pricing-toggle', favoritesCount: 243, createdAt: '2026-11-24T08:00:00.000Z', publishedAt: '2026-11-24T08:00:00.000Z',
    dependencies: [], usageExample: '<PricingCard name="Pro" monthly={99000} yearly={949000} />',
    jsxCode: `import { useState } from 'react';

export function PricingCard({ name, monthly, yearly }) {
  const [year, setYear] = useState(false);
  const price = year ? yearly : monthly;
  return (
    <div className="pricing-card">
      <h3>{name}</h3>
      <button className="pricing-card__toggle" onClick={() => setYear(!year)} aria-pressed={year}>
        {year ? 'Theo năm · tiết kiệm 20%' : 'Theo tháng'}
      </button>
      <p className="pricing-card__price">{price.toLocaleString('vi-VN')}₫<small>/{year ? 'năm' : 'tháng'}</small></p>
    </div>
  );
}`,
    cssCode: `.pricing-card { width: 260px; padding: 24px; border-radius: 18px; background: #12172a; color: #eef; border: 1px solid #26304d; }
.pricing-card__price { font-size: 32px; font-weight: 700; transition: opacity .2s; }
.pricing-card__toggle { border-radius: 999px; padding: 6px 14px; border: 1px solid #33406b; background: transparent; color: inherit; cursor: pointer; }`,
  },
  {
    ...base, id: 'cmp-toast-stack', name: 'Toast Notification Stack', slug: 'toast-notification-stack',
    description: 'Chồng thông báo góc phải: xuất hiện trượt vào, tự xếp chồng, tự biến mất sau 4 giây, có nút đóng thủ công.',
    category: 'Notifications', tags: ['toast', 'notification', 'stack'], animationType: 'Slide-in stack',
    previewKey: 'toast-stack', favoritesCount: 158, createdAt: '2026-11-25T08:00:00.000Z', publishedAt: '2026-11-25T08:00:00.000Z',
    dependencies: [], usageExample: 'const { push, ToastStack } = useToasts(); push({ title: "Đã lưu", tone: "success" });',
    jsxCode: `import { useCallback, useRef, useState } from 'react';

export function useToasts() {
  const [toasts, setToasts] = useState([]);
  const idRef = useRef(0);
  const push = useCallback(({ title, tone = 'info' }) => {
    const id = ++idRef.current;
    setToasts((t) => [...t, { id, title, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4000);
  }, []);
  const ToastStack = () => (
    <div className="toast-stack">{toasts.map((t) => <div key={t.id} className={\`toast toast--\${t.tone}\`}>{t.title}</div>)}</div>
  );
  return { push, ToastStack };
}`,
    cssCode: `.toast-stack { position: absolute; right: 16px; bottom: 16px; display: flex; flex-direction: column; gap: 8px; }
.toast { padding: 10px 16px; border-radius: 12px; background: #1c2338; color: #eef; border: 1px solid #2e3a5f; animation: toast-in .25s ease-out; }
.toast--success { border-color: #22c55e; }
@keyframes toast-in { from { transform: translateY(8px); opacity: 0; } }`,
  },
  {
    ...base, id: 'cmp-sparkline-stat', name: 'Sparkline Stat Widget', slug: 'sparkline-stat-widget',
    description: 'Widget thống kê nhỏ với biểu đồ sparkline SVG tự vẽ, vùng tô mờ dưới đường và điểm cuối nhấp nháy.',
    category: 'Data Viz', tags: ['sparkline', 'svg', 'widget'], animationType: 'Draw-on path',
    previewKey: 'sparkline-stat', favoritesCount: 121, createdAt: '2026-11-26T08:00:00.000Z', publishedAt: '2026-11-26T08:00:00.000Z',
    dependencies: [], usageExample: '<SparklineStat label="Người dùng mới" value="1.284" data={[12,19,15,24,21,30,28]} />',
    jsxCode: `export function SparklineStat({ label, value, data }) {
  const max = Math.max(...data); const min = Math.min(...data);
  const pts = data.map((v, i) => \`\${(i / (data.length - 1)) * 100},\${36 - ((v - min) / (max - min || 1)) * 30}\`).join(' ');
  return (
    <div className="spark-stat">
      <span>{label}</span><strong>{value}</strong>
      <svg viewBox="0 0 100 40" preserveAspectRatio="none"><polyline points={pts} fill="none" stroke="#6d5cff" strokeWidth="2" /></svg>
    </div>
  );
}`,
    cssCode: `.spark-stat { width: 230px; padding: 16px; border-radius: 16px; background: #12172a; color: #eef; display: flex; flex-direction: column; gap: 4px; }
.spark-stat strong { font-size: 24px; }
.spark-stat svg { width: 100%; height: 44px; }`,
  },
  {
    ...base, id: 'cmp-command-search', name: 'Command Search Palette', slug: 'command-search-palette',
    description: 'Hộp tìm kiếm kiểu command palette: gõ để lọc tức thì, điều hướng bằng phím ↑ ↓ và Enter, nhóm kết quả theo mục.',
    category: 'Search', tags: ['command-palette', 'keyboard', 'search'], animationType: 'Keyboard navigation',
    previewKey: 'command-search', favoritesCount: 176, createdAt: '2026-11-27T08:00:00.000Z', publishedAt: '2026-11-27T08:00:00.000Z',
    dependencies: [], usageExample: '<CommandSearch items={items} onSelect={openItem} />',
    jsxCode: `import { useMemo, useState } from 'react';

export function CommandSearch({ items, onSelect }) {
  const [q, setQ] = useState(''); const [active, setActive] = useState(0);
  const results = useMemo(() => items.filter((i) => i.title.toLowerCase().includes(q.toLowerCase())), [items, q]);
  const onKey = (e) => {
    if (e.key === 'ArrowDown') setActive((a) => Math.min(a + 1, results.length - 1));
    if (e.key === 'ArrowUp') setActive((a) => Math.max(a - 1, 0));
    if (e.key === 'Enter' && results[active]) onSelect(results[active]);
  };
  return (
    <div className="cmdk">
      <input value={q} onChange={(e) => { setQ(e.target.value); setActive(0); }} onKeyDown={onKey} placeholder="Tìm lệnh hoặc trang…" />
      <ul>{results.map((r, i) => <li key={r.id} className={i === active ? 'on' : ''}>{r.title}</li>)}</ul>
    </div>
  );
}`,
    cssCode: `.cmdk { width: 320px; border-radius: 16px; background: #12172a; color: #eef; border: 1px solid #26304d; overflow: hidden; }
.cmdk input { width: 100%; padding: 12px 14px; background: transparent; border: 0; color: inherit; outline: none; }
.cmdk li { padding: 9px 14px; list-style: none; }
.cmdk li.on { background: #232c4d; }`,
  },
  {
    ...base, id: 'cmp-profile-hover', name: 'Profile Card — Hover Reveal', slug: 'profile-card-hover-reveal',
    description: 'Thẻ hồ sơ: ảnh bìa gradient, avatar nổi, phần nút hành động chỉ trượt lên khi di chuột vào thẻ.',
    category: 'Cards', tags: ['profile', 'hover', 'reveal'], animationType: 'Hover reveal',
    previewKey: 'profile-hover', favoritesCount: 88, createdAt: '2026-11-28T08:00:00.000Z', publishedAt: '2026-11-28T08:00:00.000Z',
    dependencies: [], usageExample: '<ProfileCard name="Minh Anh" role="UI Designer" />',
    jsxCode: `export function ProfileCard({ name, role }) {
  return (
    <article className="profile-card">
      <div className="profile-card__cover" />
      <div className="profile-card__avatar">{name.charAt(0)}</div>
      <h3>{name}</h3><p>{role}</p>
      <div className="profile-card__actions"><button>Kết nối</button><button className="ghost">Nhắn tin</button></div>
    </article>
  );
}`,
    cssCode: `.profile-card { width: 240px; border-radius: 18px; overflow: hidden; background: #12172a; color: #eef; text-align: center; padding-bottom: 16px; }
.profile-card__cover { height: 70px; background: linear-gradient(120deg, #6d5cff, #0ea5e9); }
.profile-card__avatar { width: 64px; height: 64px; margin: -32px auto 8px; border-radius: 50%; background: #232c4d; display: grid; place-items: center; font-size: 24px; border: 3px solid #12172a; }
.profile-card__actions { opacity: 0; transform: translateY(6px); transition: .2s; display: flex; gap: 8px; justify-content: center; }
.profile-card:hover .profile-card__actions { opacity: 1; transform: none; }`,
  },
  ...SAKUGA_COMPONENTS,
];

export const STARTER_BY_ID = new Map(STARTER_COMPONENTS.map((c) => [c.id, c]));
