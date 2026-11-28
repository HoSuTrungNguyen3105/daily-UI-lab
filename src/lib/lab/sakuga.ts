import type { UiComponent } from './types';

// Bộ 12 control phong cách anime lấy cảm hứng từ Sakuga VFX Gallery
// (sakuga-vfx.vercel.app/gallery) — code React viết mới cho Daily UI Lab,
// không sao chép mã nguồn của trang đó. Hiệu ứng chung: squash & stretch
// theo lò xo, vụ nổ va chạm, khói/bụi và chữ hiệu ứng âm thanh manga.
const base = {
  framework: 'React' as const,
  generatedBy: 'sakuga-inspired (Muse)',
  status: 'published' as const,
  source: 'starter' as const,
  dependencies: [] as string[],
  createdAt: '2026-11-28T15:30:00.000Z',
  publishedAt: '2026-11-28T15:30:00.000Z',
};

const BURST_CSS = `.burst { position: absolute; inset: 0; pointer-events: none; }
.burst i { position: absolute; left: 50%; top: 50%; width: 4px; height: 12px; margin: -6px 0 0 -2px; border-radius: 4px; background: #ffd166; animation: burst-fly .45s ease-out forwards; }
@keyframes burst-fly { from { opacity: 1; margin-top: -6px; } to { opacity: 0; margin-top: -34px; } }
@keyframes squash { 0% { transform: scale(1,1); } 30% { transform: scale(1.18,.78); } 55% { transform: scale(.92,1.1); } 75% { transform: scale(1.04,.97); } 100% { transform: scale(1,1); } }
.sfx { position: absolute; right: -14px; top: -20px; font-weight: 900; font-style: italic; color: #ffd166; text-shadow: 2px 2px 0 #b3001b; animation: sfx-pop .6s cubic-bezier(.34,2,.64,1) forwards; }
@keyframes sfx-pop { 0% { opacity: 0; transform: scale(.3) rotate(-10deg); } 35% { opacity: 1; transform: scale(1.25) rotate(3deg); } 100% { opacity: 0; transform: scale(1); } }`;

export const SAKUGA_COMPONENTS: UiComponent[] = [
  {
    ...base, id: 'cmp-anime-impact-button', name: 'Anime Impact Button', slug: 'anime-impact-button',
    description: 'Nút chính phong cách anime: bấm vào là nảy squash & stretch, tia va chạm văng ra kèm chữ hiệu ứng manga "ドン!", xong dấu tick đáp xuống báo thành công.',
    category: 'Buttons', tags: ['anime', 'impact', 'squash', 'manga-sfx'], animationType: 'Impact burst',
    previewKey: 'anime-impact-button', favoritesCount: 96, usageExample: '<AnimeImpactButton>Xác nhận</AnimeImpactButton>',
    jsxCode: `import { useState } from 'react';

export function AnimeImpactButton({ children }) {
  const [burst, setBurst] = useState(0);
  const [done, setDone] = useState(false);
  const click = () => { setBurst(b => b + 1); setDone(false); setTimeout(() => setDone(true), 550); };
  return (
    <button className="anime-btn" onClick={click}>
      {done ? '✓ Xong!' : children}
      {burst > 0 && <span key={burst} className="burst">{Array.from({ length: 8 }, (_, i) => <i key={i} style={{ transform: 'rotate(' + i * 45 + 'deg) translateY(-6px)' }} />)}</span>}
      {burst > 0 && <span key={'s' + burst} className="sfx">ドン!</span>}
    </button>
  );
}`,
    cssCode: `.anime-btn { position: relative; padding: 13px 30px; border: 0; border-radius: 14px; font-weight: 700; cursor: pointer; background: linear-gradient(135deg, #ff5d8f, #ff8a5c); color: #fff; box-shadow: 0 10px 26px rgba(255,93,143,.35); }
.anime-btn:active { animation: squash .38s cubic-bezier(.34,2.2,.64,1); }
` + BURST_CSS,
  },
  {
    ...base, id: 'cmp-anime-ghost-button', name: 'Anime Ghost Button', slug: 'anime-ghost-button',
    description: 'Nút phụ/hủy với phản ứng nhẹ hơn: squash mềm và làn khói xanh tản ra khi bấm, giữ vai trò thị giác phụ cạnh nút chính.',
    category: 'Buttons', tags: ['anime', 'ghost', 'smoke', 'secondary'], animationType: 'Soft puff',
    previewKey: 'anime-ghost-button', favoritesCount: 41, usageExample: '<AnimeGhostButton>Hủy bỏ</AnimeGhostButton>',
    jsxCode: `import { useState } from 'react';

export function AnimeGhostButton({ children }) {
  const [burst, setBurst] = useState(0);
  return (
    <button className="anime-ghost" onClick={() => setBurst(b => b + 1)}>
      {children}
      {burst > 0 && <span key={burst} className="burst burst--soft">{Array.from({ length: 8 }, (_, i) => <i key={i} style={{ transform: 'rotate(' + i * 45 + 'deg) translateY(-6px)' }} />)}</span>}
    </button>
  );
}`,
    cssCode: `.anime-ghost { position: relative; padding: 13px 30px; border-radius: 14px; font-weight: 700; cursor: pointer; background: #1b2340; color: #dbe2ff; border: 1px solid #33406e; }
.anime-ghost:active { animation: squash .38s cubic-bezier(.34,2.2,.64,1); }
.burst--soft i { background: #9db4ff; height: 9px; }
` + BURST_CSS,
  },
  {
    ...base, id: 'cmp-anime-toggle', name: 'Anime Toggle Switch', slug: 'anime-toggle-switch',
    description: 'Công tắc bật/tắt: núm trượt vượt đích rồi nảy lại theo lò xo (overshoot), kèm làn khói nhỏ mỗi lần gạt.',
    category: 'Forms', tags: ['anime', 'toggle', 'spring', 'overshoot'], animationType: 'Spring overshoot',
    previewKey: 'anime-toggle', favoritesCount: 58, usageExample: '<AnimeToggle label="Thông báo" />',
    jsxCode: `import { useState } from 'react';

export function AnimeToggle({ label }) {
  const [on, setOn] = useState(false);
  return (
    <label className="anime-toggle-row">
      <span>{label}</span>
      <button className={'anime-toggle' + (on ? ' on' : '')} role="switch" aria-checked={on} onClick={() => setOn(!on)}>
        <span className="knob" />
      </button>
      <span>{on ? 'Bật' : 'Tắt'}</span>
    </label>
  );
}`,
    cssCode: `.anime-toggle { position: relative; width: 58px; height: 32px; border-radius: 999px; border: 1px solid #33406e; background: #1b2340; cursor: pointer; }
.anime-toggle .knob { position: absolute; top: 3px; left: 3px; width: 24px; height: 24px; border-radius: 50%; background: #8ea2d8; transition: left .38s cubic-bezier(.34,2.4,.64,1), background .2s; }
.anime-toggle.on { background: #6d5cff; }
.anime-toggle.on .knob { left: 29px; background: #fff; }`,
  },
  {
    ...base, id: 'cmp-momentum-slider', name: 'Momentum Slider — Cloud Thumb', slug: 'momentum-slider-cloud',
    description: 'Thanh trượt có đám mây cưỡi trên núm: kéo nhanh rồi thả khi đang di chuyển, núm bay tiếp theo quán tính rồi chậm dần.',
    category: 'Forms', tags: ['anime', 'slider', 'momentum', 'cloud'], animationType: 'Momentum fling',
    previewKey: 'anime-slider', favoritesCount: 73, usageExample: '<MomentumSlider label="Âm lượng" />',
    jsxCode: `import { useEffect, useRef, useState } from 'react';

export function MomentumSlider({ label }) {
  const [v, setV] = useState(30);
  const vel = useRef(0); const last = useRef(null); const raf = useRef(0);
  const fling = () => { const step = () => { vel.current *= 0.94; if (Math.abs(vel.current) < 0.02) return;
    setV(cur => Math.min(100, Math.max(0, cur + vel.current))); raf.current = requestAnimationFrame(step); };
    raf.current = requestAnimationFrame(step); };
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  return (
    <div className="m-slider">
      <span>{label} · {Math.round(v)}%</span>
      <div className="m-slider__rail">
        <div className="m-slider__fill" style={{ width: v + '%' }} />
        <div className="m-cloud" style={{ left: 'calc(' + v + '% - 14px)' }} />
        <input type="range" min="0" max="100" value={v}
          onChange={e => { const n = Number(e.target.value); if (last.current !== null) vel.current = n - last.current; last.current = n; setV(n); }}
          onPointerUp={fling} onPointerDown={() => { cancelAnimationFrame(raf.current); last.current = null; }} />
      </div>
    </div>
  );
}`,
    cssCode: `.m-slider__rail { position: relative; width: 240px; height: 34px; }
.m-slider__fill { position: absolute; top: 15px; left: 0; height: 6px; border-radius: 6px; background: linear-gradient(90deg, #6d5cff, #0ea5e9); }
.m-cloud { position: absolute; top: 2px; width: 30px; height: 18px; background: #eef2ff; border-radius: 999px; box-shadow: -8px 4px 0 -2px #eef2ff, 8px 4px 0 -3px #eef2ff; pointer-events: none; }
.m-slider input { position: absolute; inset: 0; width: 100%; opacity: 0; cursor: pointer; }`,
  },
  {
    ...base, id: 'cmp-anime-checkbox', name: 'Anime Checkbox Burst', slug: 'anime-checkbox-burst',
    description: 'Ô tích: dấu tick tự vẽ bằng nét SVG, hộp nảy squash và tia sáng văng ra đúng khoảnh khắc tích xong.',
    category: 'Forms', tags: ['anime', 'checkbox', 'draw', 'burst'], animationType: 'Draw + burst',
    previewKey: 'anime-checkbox', favoritesCount: 47, usageExample: '<AnimeCheckbox label="Ghi nhớ đăng nhập" />',
    jsxCode: `import { useState } from 'react';

export function AnimeCheckbox({ label }) {
  const [on, setOn] = useState(false);
  return (
    <label className="anime-check">
      <button className={'box' + (on ? ' on' : '')} role="checkbox" aria-checked={on} onClick={() => setOn(!on)}>
        <svg viewBox="0 0 24 24"><polyline points="4,13 10,19 20,6" /></svg>
      </button>
      <span>{label}</span>
    </label>
  );
}`,
    cssCode: `.anime-check { display: flex; gap: 10px; align-items: center; }
.anime-check .box { width: 30px; height: 30px; border-radius: 9px; border: 2px solid #46538a; background: #141a30; cursor: pointer; display: grid; place-items: center; }
.anime-check svg { width: 20px; height: 20px; fill: none; stroke: #fff; stroke-width: 3.4; stroke-linecap: round; stroke-linejoin: round; }
.anime-check polyline { stroke-dasharray: 30; stroke-dashoffset: 30; }
.anime-check .box.on { background: #22c55e; border-color: #22c55e; animation: squash .38s cubic-bezier(.34,2.2,.64,1); }
.anime-check .box.on polyline { animation: draw .3s .05s ease forwards; }
@keyframes draw { to { stroke-dashoffset: 0; } }
@keyframes squash { 0% { transform: scale(1,1); } 30% { transform: scale(1.18,.78); } 55% { transform: scale(.92,1.1); } 100% { transform: scale(1,1); } }`,
  },
  {
    ...base, id: 'cmp-anime-radio', name: 'Anime Radio Splash', slug: 'anime-radio-splash',
    description: 'Nhóm radio: chọn sang phương án khác thì vòng nước bắn tỏa (splash ring) lan ra từ nút vừa chọn, chấm tròn nảy lò xo.',
    category: 'Forms', tags: ['anime', 'radio', 'splash'], animationType: 'Splash ring',
    previewKey: 'anime-radio', favoritesCount: 33, usageExample: '<AnimeRadio options={["A", "B"]} />',
    jsxCode: `import { useState } from 'react';

export function AnimeRadio({ options }) {
  const [sel, setSel] = useState(options[0]);
  return (
    <div role="radiogroup" className="anime-radio-group">
      {options.map(o => (
        <button key={o} role="radio" aria-checked={sel === o} className={'anime-radio' + (sel === o ? ' on' : '')} onClick={() => setSel(o)}>
          <span className="dot" /> {o}
          {sel === o && <span className="splash" />}
        </button>
      ))}
    </div>
  );
}`,
    cssCode: `.anime-radio { position: relative; display: inline-flex; gap: 8px; align-items: center; padding: 10px 16px; margin-right: 8px; border-radius: 999px; border: 1px solid #33406e; background: #141a30; color: #dbe2ff; cursor: pointer; }
.anime-radio .dot { width: 14px; height: 14px; border-radius: 50%; border: 2px solid #8ea2d8; }
.anime-radio.on { border-color: #6d5cff; }
.anime-radio.on .dot { background: #6d5cff; border-color: #6d5cff; }
.anime-radio .splash { position: absolute; inset: -2px; border-radius: 999px; border: 2px solid #6d5cff; animation: splash-ring .45s ease-out forwards; pointer-events: none; }
@keyframes splash-ring { from { opacity: .9; transform: scale(.92); } to { opacity: 0; transform: scale(1.18); } }`,
  },
  {
    ...base, id: 'cmp-anime-input', name: 'Anime Focus Input', slug: 'anime-focus-input',
    description: 'Ô nhập liệu: khi focus, nhãn bay lên và một vệt chém gradient quét kẻ chân từ trái sang phải, kèm tia lửa nhỏ.',
    category: 'Forms', tags: ['anime', 'input', 'focus', 'slash'], animationType: 'Slash underline',
    previewKey: 'anime-input', favoritesCount: 52, usageExample: '<AnimeInput label="Tên của bạn" />',
    jsxCode: `export function AnimeInput({ label }) {
  return (
    <div className="anime-input">
      <input placeholder=" " aria-label={label} />
      <label>{label}</label>
      <span className="line" />
    </div>
  );
}`,
    cssCode: `.anime-input { position: relative; width: 240px; }
.anime-input input { width: 100%; padding: 16px 12px 8px; background: #141a30; border: 1px solid #26304d; border-radius: 10px; color: #eef; outline: none; }
.anime-input label { position: absolute; left: 12px; top: 12px; color: #8b96b8; font-size: 13px; pointer-events: none; transition: .18s; }
.anime-input input:focus + label, .anime-input input:not(:placeholder-shown) + label { top: 4px; font-size: 10px; color: #8ea2d8; }
.anime-input .line { position: absolute; left: 0; bottom: 0; height: 3px; width: 0; background: linear-gradient(90deg, #ff5d8f, #ffd166); border-radius: 3px; transition: width .3s cubic-bezier(.7,0,.2,1); }
.anime-input:focus-within .line { width: 100%; }`,
  },
  {
    ...base, id: 'cmp-anime-tabs', name: 'Anime Tabs — Squash Indicator', slug: 'anime-tabs-squash',
    description: 'Thanh tab: vệt mực chạy dưới tab đang chọn nảy overshoot khi trượt sang, hỗ trợ phím mũi tên trái/phải như tab chuẩn.',
    category: 'Navigation', tags: ['anime', 'tabs', 'indicator', 'keyboard'], animationType: 'Sliding indicator',
    previewKey: 'anime-tabs', favoritesCount: 64, usageExample: '<AnimeTabs tabs={["Trang chủ", "Hồ sơ", "Cài đặt"]} />',
    jsxCode: `import { useState } from 'react';

export function AnimeTabs({ tabs }) {
  const [i, setI] = useState(0);
  return (
    <div className="anime-tabs" role="tablist"
      onKeyDown={e => { if (e.key === 'ArrowRight') setI((i + 1) % tabs.length); if (e.key === 'ArrowLeft') setI((i + tabs.length - 1) % tabs.length); }}>
      {tabs.map((t, n) => <button key={t} role="tab" aria-selected={i === n} className={i === n ? 'on' : ''} onClick={() => setI(n)}>{t}</button>)}
      <span className="ink" style={{ transform: 'translateX(' + i * 100 + '%)' }} />
    </div>
  );
}`,
    cssCode: `.anime-tabs { position: relative; display: inline-flex; background: #141a30; border: 1px solid #26304d; border-radius: 999px; padding: 4px; }
.anime-tabs button { position: relative; z-index: 1; width: 96px; padding: 8px 0; border: 0; background: transparent; color: #9db4ff; border-radius: 999px; cursor: pointer; }
.anime-tabs button.on { color: #fff; font-weight: 700; }
.anime-tabs .ink { position: absolute; top: 4px; left: 4px; width: 96px; height: calc(100% - 8px); background: #6d5cff; border-radius: 999px; transition: transform .38s cubic-bezier(.34,1.9,.64,1); }`,
  },
  {
    ...base, id: 'cmp-storm-progress', name: 'Storm Progress Bar', slug: 'storm-progress-bar',
    description: 'Thanh tiến trình tự chạy theo từng đợt (surges) như trời sắp mưa: đám mây giông cưỡi trên mép thanh, chữ manga "ゴゴゴゴ" rung theo; bấm vào để chạy lại.',
    category: 'Loaders', tags: ['anime', 'progress', 'storm', 'cloud'], animationType: 'Surge loading',
    previewKey: 'storm-progress', favoritesCount: 81, usageExample: '<StormProgress />',
    jsxCode: `import { useEffect, useState } from 'react';

export function StormProgress() {
  const [p, setP] = useState(0);
  const [run, setRun] = useState(1);
  useEffect(() => { setP(0);
    const id = setInterval(() => setP(cur => { const n = cur + (Math.random() < 0.3 ? 0 : Math.random() * 9 + 2);
      if (n >= 100) { clearInterval(id); return 100; } return n; }), 220);
    return () => clearInterval(id); }, [run]);
  return (
    <div className="storm" role="progressbar" aria-valuenow={Math.round(p)} onClick={() => setRun(r => r + 1)}>
      <div className="storm__fill" style={{ width: p + '%' }} />
      <div className="storm__cloud" style={{ left: 'calc(' + p + '% - 16px)' }} />
      {p < 100 && <span className="storm__sfx">ゴゴゴゴ</span>}
    </div>
  );
}`,
    cssCode: `.storm { position: relative; width: 260px; height: 16px; border-radius: 999px; background: #26304d; cursor: pointer; }
.storm__fill { height: 100%; border-radius: 999px; background: linear-gradient(90deg, #ff5d8f, #ff8a5c); transition: width .22s ease; }
.storm__cloud { position: absolute; top: -12px; width: 30px; height: 18px; background: #aab6d3; border-radius: 999px; box-shadow: -8px 4px 0 -2px #aab6d3, 8px 4px 0 -3px #aab6d3; }
.storm__sfx { position: absolute; right: -8px; top: -26px; color: #aab6d3; font-weight: 900; font-style: italic; font-size: 12px; animation: rumble .3s infinite alternate; }
@keyframes rumble { from { transform: translateX(0) rotate(-2deg); } to { transform: translateX(2px) rotate(2deg); } }`,
  },
  {
    ...base, id: 'cmp-anime-rating', name: 'Anime Star Rating', slug: 'anime-star-rating',
    description: 'Chấm sao: sao sáng dần theo rê chuột, sao được chọn nảy squash và bắn tia như trúng đòn hoàn hảo.',
    category: 'Forms', tags: ['anime', 'rating', 'stars', 'burst'], animationType: 'Pop + burst',
    previewKey: 'anime-rating', favoritesCount: 69, usageExample: '<AnimeRating />',
    jsxCode: `import { useState } from 'react';

export function AnimeRating() {
  const [v, setV] = useState(0); const [hover, setHover] = useState(0);
  return (
    <div className="anime-rating" role="radiogroup" aria-label="Đánh giá sao">
      {[1, 2, 3, 4, 5].map(n => (
        <button key={n} aria-label={n + ' sao'} className={'star' + ((hover || v) >= n ? ' lit' : '') + (v === n ? ' picked' : '')}
          onMouseEnter={() => setHover(n)} onMouseLeave={() => setHover(0)} onClick={() => setV(n)}>★</button>
      ))}
    </div>
  );
}`,
    cssCode: `.anime-rating { display: flex; gap: 4px; }
.anime-rating .star { font-size: 30px; line-height: 1; background: none; border: 0; cursor: pointer; color: #33406e; }
.anime-rating .star.lit { color: #ffd166; }
.anime-rating .star.picked { animation: squash .4s cubic-bezier(.34,2.2,.64,1); }
@keyframes squash { 0% { transform: scale(1,1); } 30% { transform: scale(1.18,.78); } 55% { transform: scale(.92,1.1); } 100% { transform: scale(1,1); } }`,
  },
  {
    ...base, id: 'cmp-anime-toast', name: 'Anime Speed Toast', slug: 'anime-speed-toast',
    description: 'Thông báo lao vào theo vệt tốc độ (speed lines) rồi đáp xuống kèm bụi khói; tự biến mất sau 2,6 giây hoặc bấm ✕.',
    category: 'Notifications', tags: ['anime', 'toast', 'speed-lines', 'dust'], animationType: 'Streak in',
    previewKey: 'anime-toast', favoritesCount: 57, usageExample: '<AnimeToast message="Đã lưu thành công!" />',
    jsxCode: `import { useEffect, useState } from 'react';

export function AnimeToast({ message }) {
  const [show, setShow] = useState(0);
  useEffect(() => { if (!show) return; const id = setTimeout(() => setShow(0), 2600); return () => clearTimeout(id); }, [show]);
  return (
    <div>
      <button onClick={() => setShow(s => s + 1)}>Lưu</button>
      {show > 0 && <div key={show} className="anime-toast" role="status"><span className="lines" />{message}
        <button aria-label="Đóng" onClick={() => setShow(0)}>✕</button></div>}
    </div>
  );
}`,
    cssCode: `.anime-toast { display: inline-flex; gap: 10px; align-items: center; background: #123324; color: #d9ffe6; border: 1px solid #22c55e; padding: 11px 14px; border-radius: 12px; animation: streak .45s cubic-bezier(.2,1.4,.3,1); }
.anime-toast .lines { width: 22px; height: 12px; background: repeating-linear-gradient(180deg, #22c55e 0 2px, transparent 2px 5px); clip-path: polygon(0 0, 100% 50%, 0 100%); }
@keyframes streak { from { opacity: 0; transform: translateX(-46px) skewX(-12deg); } to { opacity: 1; transform: none; } }`,
  },
  {
    ...base, id: 'cmp-anime-tooltip', name: 'Anime Pop Tooltip', slug: 'anime-pop-tooltip',
    description: 'Gợi ý bật ra từ nút "?" với độ nảy overshoot từ điểm neo, hiện khi rê chuột, focus bằng bàn phím hoặc chạm.',
    category: 'Feedback', tags: ['anime', 'tooltip', 'pop', 'overshoot'], animationType: 'Pop overshoot',
    previewKey: 'anime-tooltip', favoritesCount: 29, usageExample: '<AnimeTooltip text="Mẹo hữu ích" />',
    jsxCode: `export function AnimeTooltip({ text }) {
  return (
    <span className="anime-tip">
      <button className="anime-tip__btn" aria-describedby="tip-text">?</button>
      <span className="anime-tip__bubble" id="tip-text" role="tooltip">{text}</span>
    </span>
  );
}`,
    cssCode: `.anime-tip { position: relative; display: inline-block; }
.anime-tip__btn { width: 38px; height: 38px; border-radius: 50%; border: 1px solid #33406e; background: #1b2340; color: #dbe2ff; font-weight: 800; cursor: pointer; }
.anime-tip__bubble { position: absolute; bottom: calc(100% + 12px); left: 50%; transform: translateX(-50%) scale(.6); transform-origin: 50% 100%; width: 210px; background: #232c4d; color: #eef; border: 1px solid #33406e; padding: 9px 11px; border-radius: 10px; font-size: 12.5px; opacity: 0; pointer-events: none; transition: .28s cubic-bezier(.34,2,.64,1); }
.anime-tip:hover .anime-tip__bubble, .anime-tip:focus-within .anime-tip__bubble { opacity: 1; transform: translateX(-50%) scale(1); }`,
  },
];
