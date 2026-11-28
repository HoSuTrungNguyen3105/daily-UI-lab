import { useEffect, useRef, useState } from 'react';

// Previews inspired by the Sakuga VFX gallery (sakuga-vfx.vercel.app):
// ordinary controls that react like anime — squash & stretch springs, impact
// bursts, dust puffs and manga sound-effect lettering. Original React
// implementations written for Daily UI Lab; keys match UiComponent.previewKey.

function Burst({ n, tone = 'hot' }: { n: number; tone?: 'hot' | 'soft' }) {
  if (!n) return null;
  return (
    <span key={n} className={`sk-burst sk-burst--${tone}`} aria-hidden>
      {Array.from({ length: 8 }, (_, i) => (
        <i key={i} style={{ transform: `rotate(${i * 45}deg) translateY(-6px)` }} />
      ))}
    </span>
  );
}

function Sfx({ n, text }: { n: number; text: string }) {
  if (!n) return null;
  return <span key={n} className="sk-sfx" aria-hidden>{text}</span>;
}

function ImpactButton() {
  const [burst, setBurst] = useState(0);
  const [done, setDone] = useState(false);
  const click = () => {
    setBurst((b) => b + 1); setDone(false);
    setTimeout(() => setDone(true), 550);
  };
  return (
    <div className="sk-stage">
      <button className="sk-btn sk-btn--primary" onClick={click}>
        {done ? '✓ Xong!' : 'Xác nhận'}
        <Burst n={burst} /><Sfx n={burst} text="ドン!" />
      </button>
    </div>
  );
}

function GhostButton() {
  const [burst, setBurst] = useState(0);
  return (
    <div className="sk-stage">
      <button className="sk-btn sk-btn--ghost" onClick={() => setBurst((b) => b + 1)}>
        Hủy bỏ<Burst n={burst} tone="soft" /><Sfx n={burst} text="シュッ" />
      </button>
    </div>
  );
}

function AnimeToggle() {
  const [on, setOn] = useState(false);
  const [burst, setBurst] = useState(0);
  return (
    <div className="sk-stage sk-stage--row">
      <span className="sk-label">Thông báo</span>
      <button className={`sk-toggle ${on ? 'on' : ''}`} role="switch" aria-checked={on}
        onClick={() => { setOn(!on); setBurst((b) => b + 1); }}>
        <span className="sk-toggle__knob" /><Burst n={burst} tone="soft" />
      </button>
      <span className="sk-label">{on ? 'Bật' : 'Tắt'}</span>
    </div>
  );
}

function MomentumSlider() {
  const [v, setV] = useState(30);
  const vel = useRef(0); const last = useRef<number | null>(null); const raf = useRef(0);
  const fling = () => {
    cancelAnimationFrame(raf.current);
    const step = () => {
      vel.current *= 0.94;
      if (Math.abs(vel.current) < 0.02) return;
      setV((cur) => {
        const next = Math.min(100, Math.max(0, cur + vel.current));
        if (next === 0 || next === 100) vel.current = 0;
        return next;
      });
      raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  };
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  return (
    <div className="sk-stage sk-stage--col">
      <span className="sk-label">Âm lượng · {Math.round(v)}%</span>
      <div className="sk-slider">
        <div className="sk-slider__track"><div className="sk-slider__fill" style={{ width: `${v}%` }} /></div>
        <div className="sk-cloud" style={{ left: `calc(${v}% - 14px)` }} aria-hidden />
        <input type="range" min={0} max={100} value={v} aria-label="Âm lượng"
          onChange={(e) => {
            const next = Number(e.target.value);
            if (last.current !== null) vel.current = next - last.current;
            last.current = next; setV(next);
          }}
          onPointerUp={fling} onPointerDown={() => { cancelAnimationFrame(raf.current); last.current = null; }} />
      </div>
      <span className="sk-hint">Kéo nhanh rồi thả — núm trượt bay tiếp theo quán tính</span>
    </div>
  );
}

function AnimeCheckbox() {
  const [on, setOn] = useState(false);
  const [burst, setBurst] = useState(0);
  return (
    <div className="sk-stage">
      <label className="sk-check">
        <button className={`sk-check__box ${on ? 'on' : ''}`} role="checkbox" aria-checked={on} aria-label="Ghi nhớ đăng nhập"
          onClick={() => { if (!on) setBurst((b) => b + 1); setOn(!on); }}>
          <svg viewBox="0 0 24 24"><polyline points="4,13 10,19 20,6" /></svg>
          <Burst n={burst} />
        </button>
        <span className="sk-label">Ghi nhớ đăng nhập</span>
      </label>
    </div>
  );
}

function AnimeRadio() {
  const [sel, setSel] = useState('A');
  return (
    <div className="sk-stage sk-stage--row" role="radiogroup" aria-label="Chọn phương án">
      {['A', 'B'].map((o) => (
        <button key={o} role="radio" aria-checked={sel === o} className={`sk-radio ${sel === o ? 'on' : ''}`} onClick={() => setSel(o)}>
          <span className="sk-radio__dot" /> Phương án {o}
          {sel === o && <span key={o + sel} className="sk-splash" aria-hidden />}
        </button>
      ))}
    </div>
  );
}

function AnimeInput() {
  const [burst, setBurst] = useState(0);
  const [val, setVal] = useState('');
  return (
    <div className="sk-stage sk-stage--col">
      <div className="sk-input">
        <input value={val} placeholder=" " aria-label="Tên của bạn" onChange={(e) => setVal(e.target.value)}
          onFocus={() => setBurst((b) => b + 1)} />
        <label>Tên của bạn</label>
        <span className="sk-input__line" /><Burst n={burst} tone="soft" />
      </div>
      <span className="sk-hint">Bấm vào ô để thấy vệt chém kẻ chân</span>
    </div>
  );
}

function AnimeTabs() {
  const tabs = ['Trang chủ', 'Hồ sơ', 'Cài đặt'];
  const [i, setI] = useState(0);
  const [squash, setSquash] = useState(0);
  const pick = (n: number) => { setI(n); setSquash((s) => s + 1); };
  return (
    <div className="sk-stage sk-stage--col">
      <div className="sk-tabs" role="tablist"
        onKeyDown={(e) => { if (e.key === 'ArrowRight') pick((i + 1) % 3); if (e.key === 'ArrowLeft') pick((i + 2) % 3); }}>
        {tabs.map((t, n) => (
          <button key={t} role="tab" aria-selected={i === n} className={i === n ? 'on' : ''} onClick={() => pick(n)}>{t}</button>
        ))}
        <span key={squash} className="sk-tabs__ink" style={{ transform: `translateX(${i * 100}%)` }} aria-hidden />
      </div>
      <span className="sk-hint">Dùng phím ← → để chuyển tab</span>
    </div>
  );
}

function StormProgress() {
  const [p, setP] = useState(0);
  const [runId, setRunId] = useState(1);
  useEffect(() => {
    setP(0);
    const id = setInterval(() => {
      setP((cur) => {
        const next = cur + (Math.random() < 0.3 ? 0 : Math.random() * 9 + 2); // chạy theo từng đợt
        if (next >= 100) { clearInterval(id); return 100; }
        return next;
      });
    }, 220);
    return () => clearInterval(id);
  }, [runId]);
  return (
    <div className="sk-stage sk-stage--col">
      <div className="sk-progress" role="progressbar" aria-valuenow={Math.round(p)} onClick={() => setRunId((r) => r + 1)} title="Bấm để chạy lại">
        <div className="sk-progress__fill" style={{ width: `${p}%` }} />
        <div className="sk-cloud sk-cloud--storm" style={{ left: `calc(${p}% - 16px)` }} aria-hidden />
        {p < 100 && <span className="sk-progress__sfx" aria-hidden>ゴゴゴゴ</span>}
      </div>
      <span className="sk-hint">{p >= 100 ? 'Hoàn tất! Bấm vào thanh để chạy lại' : `Đang tải ${Math.round(p)}% — chạy theo từng đợt như mây giông`}</span>
    </div>
  );
}

function AnimeRating() {
  const [v, setV] = useState(0);
  const [hover, setHover] = useState(0);
  const [burst, setBurst] = useState(0);
  return (
    <div className="sk-stage sk-stage--col">
      <div className="sk-rating" role="radiogroup" aria-label="Đánh giá sao">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} aria-label={`${n} sao`} className={`sk-star ${(hover || v) >= n ? 'lit' : ''} ${v === n ? 'picked' : ''}`}
            onMouseEnter={() => setHover(n)} onMouseLeave={() => setHover(0)}
            onClick={() => { setV(n); setBurst((b) => b + 1); }}>
            ★{v === n && <Burst n={burst} />}
          </button>
        ))}
      </div>
      <span className="sk-hint">{v ? `Bạn đã chấm ${v}/5 sao` : 'Chấm thử 5 sao xem'}</span>
    </div>
  );
}

function AnimeToast() {
  const [show, setShow] = useState(0);
  useEffect(() => { if (!show) return; const id = setTimeout(() => setShow(0), 2600); return () => clearTimeout(id); }, [show]);
  return (
    <div className="sk-stage sk-stage--col">
      <button className="sk-btn sk-btn--primary" onClick={() => setShow((s) => s + 1)}>Lưu</button>
      {show > 0 && (
        <div key={show} className="sk-toast" role="status">
          <span className="sk-toast__lines" aria-hidden /><span>Đã lưu thành công!</span><Sfx n={show} text="ピタッ" />
          <button aria-label="Đóng" onClick={() => setShow(0)}>✕</button>
        </div>
      )}
    </div>
  );
}

function AnimeTooltip() {
  return (
    <div className="sk-stage">
      <div className="sk-tip">
        <button className="sk-tip__btn" aria-describedby="sk-tip-text">?</button>
        <span className="sk-tip__bubble" id="sk-tip-text" role="tooltip">Mẹo hữu ích: rê chuột, focus hoặc chạm vào nút để mở gợi ý này.</span>
      </div>
    </div>
  );
}

export const SAKUGA_PREVIEWS: Record<string, () => React.ReactElement> = {
  'anime-impact-button': ImpactButton,
  'anime-ghost-button': GhostButton,
  'anime-toggle': AnimeToggle,
  'anime-slider': MomentumSlider,
  'anime-checkbox': AnimeCheckbox,
  'anime-radio': AnimeRadio,
  'anime-input': AnimeInput,
  'anime-tabs': AnimeTabs,
  'storm-progress': StormProgress,
  'anime-rating': AnimeRating,
  'anime-toast': AnimeToast,
  'anime-tooltip': AnimeTooltip,
};
