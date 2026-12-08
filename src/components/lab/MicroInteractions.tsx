import { useEffect, useRef, useState } from 'react';
import './micro.css';

// Demo "20 Micro-interactions" — làm lại theo trang chi tiết Atheros Learning:
// lưới 4 cột x 5 hàng, mỗi ô là 1 micro-interaction chạy thật, bấm/kéo/hover để tương tác.
// Code viết mới hoàn toàn cho Daily UI Lab (không chép mã nguồn trang gốc).

function Tile({ name, caption, children, wide }: {
  name: string; caption: string; children: React.ReactNode; wide?: boolean;
}) {
  return (
    <section className={`mi-tile ${wide ? 'mi-tile--wide' : ''}`}>
      <div className="mi-tile__stage">{children}</div>
      <h3>{name}</h3>
      <p>{caption}</p>
    </section>
  );
}

/* 1 — Accordion */
function AccordionTile() {
  const items = [
    { q: 'Shipping', a: '30 days, prepaid label' },
    { q: 'Returns', a: 'Free return within 30 days' },
    { q: 'Warranty', a: '2 years, full coverage' },
  ];
  const [open, setOpen] = useState(0);
  return (
    <div className="mi-acc">
      {items.map((it, i) => (
        <div key={it.q} className="mi-acc__item">
          <button onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i}>
            {it.q}<span>{open === i ? '−' : '+'}</span>
          </button>
          {open === i && <p>{it.a}</p>}
        </div>
      ))}
    </div>
  );
}

/* 2 — Bell ring */
function BellTile() {
  const [count, setCount] = useState(0);
  const [ringing, setRinging] = useState(false);
  const ring = () => {
    setCount((c) => c + 1); setRinging(true);
    setTimeout(() => setRinging(false), 600);
  };
  return (
    <button className="mi-bell" onClick={ring} aria-label="Notifications">
      <span className={ringing ? 'mi-bell__icon ringing' : 'mi-bell__icon'}>🔔</span>
      {count > 0 && <span className="mi-bell__badge">{count}</span>}
      <small>{count ? `${count} unread` : 'Notifications'}</small>
    </button>
  );
}

/* 3 — Liquid tabs */
function LiquidTabsTile() {
  const tabs = ['Home', 'Explore', 'Profile'];
  const [active, setActive] = useState(0);
  return (
    <div className="mi-tabs" role="tablist" aria-label="Liquid tabs">
      <span className="mi-tabs__blob" style={{ transform: `translateX(${active * 100}%)` }} />
      {tabs.map((t, i) => (
        <button key={t} role="tab" aria-selected={active === i}
          className={active === i ? 'on' : ''} onClick={() => setActive(i)}>{t}</button>
      ))}
    </div>
  );
}

/* 4 — Dynamic island */
function IslandTile() {
  const tracks = ['Dusk by Nova', 'Waves by Kite', 'Ember by Lio'];
  const [open, setOpen] = useState(false);
  const [track, setTrack] = useState(0);
  return (
    <button className={`mi-island ${open ? 'open' : ''}`} onClick={() => setOpen(!open)} aria-expanded={open}>
      {open ? (
        <span className="mi-island__player" onClick={(e) => e.stopPropagation()}>
          <span>♪ Now playing: {tracks[track]}</span>
          <span className="mi-island__next" role="button" tabIndex={0}
            onClick={() => setTrack((t) => (t + 1) % tracks.length)}>Next track ⏭</span>
        </span>
      ) : <span>♪ Music</span>}
    </button>
  );
}

/* 5 — Velocity slider */
function VelocitySliderTile() {
  const [value, setValue] = useState(54);
  const prev = useRef(54);
  const [lean, setLean] = useState(0);
  const onChange = (v: number) => {
    setLean(Math.max(-18, Math.min(18, (v - prev.current) * 1.6)));
    prev.current = v; setValue(v);
    setTimeout(() => setLean(0), 160);
  };
  return (
    <div className="mi-slider">
      <span className="mi-slider__bubble" style={{ transform: `rotate(${lean}deg)` }}>{value}</span>
      <input type="range" min={0} max={100} value={value} aria-label="Volume"
        onChange={(e) => onChange(Number(e.target.value))} />
      <small>Volume</small>
    </div>
  );
}

/* 6 — Voice record */
function VoiceTile() {
  const [rec, setRec] = useState(false);
  const [sec, setSec] = useState(0);
  useEffect(() => {
    if (!rec) return;
    const t = setInterval(() => setSec((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [rec]);
  return (
    <div className="mi-voice">
      <div className={`mi-voice__bars ${rec ? 'live' : ''}`} aria-hidden>
        {[14, 26, 10, 30, 18, 24, 12].map((h, i) => <i key={i} style={{ height: h }} />)}
      </div>
      <button onClick={() => { setRec(!rec); if (!rec) setSec(0); }}>
        {rec ? `■ Stop · 0:${String(sec).padStart(2, '0')}` : '● Record'}
      </button>
    </div>
  );
}

/* 7 — Reaction pick */
function ReactionTile() {
  const reactions = [
    { e: '❤️', n: 'Love' }, { e: '👍', n: 'Like' }, { e: '😂', n: 'Haha' },
    { e: '🎉', n: 'Party' }, { e: '😮', n: 'Wow' },
  ];
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  const [count, setCount] = useState(0);
  return (
    <div className="mi-react">
      {open && (
        <div className="mi-react__fan">
          {reactions.map((r) => (
            <button key={r.n} title={r.n} aria-label={r.n}
              onClick={() => { setPicked(r.n); setCount((c) => c + 1); setOpen(false); }}>
              {r.e}
            </button>
          ))}
        </div>
      )}
      <button onClick={() => setOpen(!open)}>☺ React</button>
      {picked && <small>{picked}, {count} reaction{count > 1 ? 's' : ''}</small>}
    </div>
  );
}

/* 8 — Toast stack */
function ToastTile() {
  const [toasts, setToasts] = useState(['Export ready', 'New reply', 'Build passed']);
  return (
    <div className="mi-toasts" tabIndex={0} aria-label="Toast stack">
      {toasts.length === 0 && <small>All dismissed</small>}
      {toasts.map((t) => (
        <div key={t} className="mi-toast">
          <span>✓ {t}</span>
          <button aria-label={`Dismiss ${t}`} onClick={() => setToasts((x) => x.filter((y) => y !== t))}>✕</button>
        </div>
      ))}
    </div>
  );
}

/* 9 — Pull to refresh */
function RefreshTile() {
  const base = [
    { n: 'Refund', v: '+18.00' }, { n: 'Coffee', v: '−4.20' },
    { n: 'Market', v: '−32.10' }, { n: 'Books', v: '−12.50' },
  ];
  const [rows, setRows] = useState(base);
  const [state, setState] = useState<'idle' | 'busy' | 'done'>('idle');
  const refresh = () => {
    if (state === 'busy') return;
    setState('busy');
    setTimeout(() => {
      setRows((r) => [{ n: `Top-up ${r.length}`, v: '+25.00' }, ...r].slice(0, 4));
      setState('done'); setTimeout(() => setState('idle'), 1200);
    }, 800);
  };
  return (
    <div className="mi-refresh">
      <button onClick={refresh} aria-label="Pull to refresh">
        {state === 'busy' ? '⟳ Refreshing…' : state === 'done' ? '✓ Updated' : '↓ Pull / Enter to refresh'}
      </button>
      <ul>{rows.map((r, i) => <li key={`${r.n}-${i}`}><span>{r.n}</span><b>{r.v}</b></li>)}</ul>
    </div>
  );
}

/* 10 — Drag to reorder */
function ReorderTile() {
  const [rows, setRows] = useState(['Design', 'Build', 'Ship']);
  const drag = useRef<number | null>(null);
  return (
    <div className="mi-reorder">
      {rows.map((r, i) => (
        <div key={r} className="mi-reorder__row" draggable
          onDragStart={() => { drag.current = i; }}
          onDragOver={(e) => e.preventDefault()}
          onDrop={() => {
            if (drag.current === null || drag.current === i) return;
            const next = [...rows];
            const [moved] = next.splice(drag.current, 1);
            next.splice(i, 0, moved); setRows(next); drag.current = null;
          }}>
          <span aria-hidden>⠿</span>{r}
        </div>
      ))}
    </div>
  );
}

/* 11 — Pattern unlock */
function PatternTile() {
  const correct = [0, 1, 2, 5, 8];
  const [path, setPath] = useState<number[]>([]);
  const [msg, setMsg] = useState('Draw: top row → down the right side');
  const tap = (d: number) => {
    if (path.includes(d)) return;
    const next = [...path, d]; setPath(next);
    if (!correct.slice(0, next.length).every((v, i) => v === next[i])) {
      setMsg('Wrong pattern'); setTimeout(() => { setPath([]); setMsg('Draw: top row → down the right side'); }, 700);
    } else if (next.length === correct.length) {
      setMsg('🔓 Unlocked');
    }
  };
  return (
    <div className="mi-pattern">
      <div className="mi-pattern__grid">
        {Array.from({ length: 9 }, (_, i) => (
          <button key={i} aria-label={`Dot ${i + 1}`}
            className={path.includes(i) ? 'on' : ''} onClick={() => tap(i)} />
        ))}
      </div>
      <small>{msg}</small>
    </div>
  );
}

/* 12 — Undo countdown */
function UndoTile() {
  const [left, setLeft] = useState<number | null>(null);
  const [deleted, setDeleted] = useState(false);
  useEffect(() => {
    if (left === null) return;
    if (left === 0) { setDeleted(true); setLeft(null); return; }
    const t = setTimeout(() => setLeft((l) => (l === null ? null : l - 1)), 1000);
    return () => clearTimeout(t);
  }, [left]);
  if (deleted) return <p className="mi-note">Deleted · <button onClick={() => setDeleted(false)}>Reset</button></p>;
  return (
    <div className="mi-undo">
      <span>📄 Report.pdf</span>
      {left === null ? (
        <button onClick={() => setLeft(5)}>Delete</button>
      ) : (
        <span className="mi-undo__row">
          <span className="mi-undo__ring">{left}</span>
          <button onClick={() => setLeft(null)}>Undo delete</button>
        </span>
      )}
    </div>
  );
}

/* 13 — Slide to confirm */
function SlideConfirmTile() {
  const [v, setV] = useState(0);
  const [paid, setPaid] = useState(false);
  return (
    <div className="mi-slide">
      {paid ? <p className="mi-note">✓ Paid · <button onClick={() => { setPaid(false); setV(0); }}>Reset</button></p> : (
        <>
          <input type="range" min={0} max={100} value={v} aria-label="Slide to pay"
            onChange={(e) => setV(Number(e.target.value))}
            onPointerUp={() => { if (v >= 95) setPaid(true); else setV(0); }}
            onKeyUp={() => { if (v >= 95) setPaid(true); }} />
          <small>Slide to pay →</small>
        </>
      )}
    </div>
  );
}

/* 14 — Typing bubble */
function TypingTile() {
  const [phase, setPhase] = useState<'idle' | 'typing' | 'done'>('idle');
  const ask = () => {
    setPhase('typing');
    setTimeout(() => setPhase('done'), 1300);
  };
  return (
    <div className="mi-typing">
      <button onClick={ask}>Ask: ETA?</button>
      {phase === 'typing' && <span className="mi-typing__dots"><i /><i /><i /></span>}
      {phase === 'done' && <span className="mi-typing__reply">5 min away</span>}
    </div>
  );
}

/* 15 — Tilt card */
function TiltTile() {
  const [t, setT] = useState({ x: 0, y: 0 });
  const [flipped, setFlipped] = useState(false);
  return (
    <div className="mi-tilt" role="button" tabIndex={0} aria-label="Tilt card, click to flip"
      style={{ transform: `perspective(500px) rotateX(${t.y}deg) rotateY(${t.x}deg) ${flipped ? 'rotateY(180deg)' : ''}` }}
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setT({ x: ((e.clientX - r.left) / r.width - 0.5) * 18, y: -((e.clientY - r.top) / r.height - 0.5) * 18 });
      }}
      onMouseLeave={() => setT({ x: 0, y: 0 })}
      onClick={() => setFlipped(!flipped)}>
      <span>{flipped ? '★ Member · 2026' : '✦ Tilt me · click to flip'}</span>
      <span className="mi-tilt__glare" style={{ left: `${50 + t.x * 2}%` }} />
    </div>
  );
}

/* 16 — Long-press menu */
function LongPressTile() {
  const [open, setOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const start = () => { timer.current = setTimeout(() => setOpen(true), 550); };
  const cancel = () => { if (timer.current) clearTimeout(timer.current); };
  return (
    <div className="mi-press">
      <button onPointerDown={start} onPointerUp={cancel} onPointerLeave={cancel}>🖼 Photo (hold)</button>
      {open && (
        <div className="mi-press__menu" role="menu">
          {['📌 Pin', '✎ Edit', '↗ Share'].map((m) => (
            <button key={m} onClick={() => setOpen(false)}>{m}</button>
          ))}
        </div>
      )}
    </div>
  );
}

/* 17 — Battery charge */
function BatteryTile() {
  const [pct, setPct] = useState(18);
  const [charging, setCharging] = useState(false);
  useEffect(() => {
    if (!charging) return;
    const t = setInterval(() => setPct((p) => {
      if (p >= 100) { setCharging(false); return 100; }
      return p + 4;
    }), 90);
    return () => clearInterval(t);
  }, [charging]);
  return (
    <div className="mi-battery">
      <div className="mi-battery__cell">
        <div className="mi-battery__liquid" style={{ height: `${pct}%` }} />
        <span>{pct}%</span>
      </div>
      <button onClick={() => { if (pct >= 100) setPct(18); else setCharging(true); }}>
        {pct >= 100 ? 'Battery full ✓' : charging ? 'Charging…' : 'Charge'}
      </button>
    </div>
  );
}

/* 18 — Streak flame */
function StreakTile() {
  const [days, setDays] = useState(4);
  const [flare, setFlare] = useState(false);
  const checkIn = () => {
    if (days < 7) setDays((d) => d + 1);
    setFlare(true); setTimeout(() => setFlare(false), 500);
  };
  return (
    <div className="mi-streak">
      <span className={`mi-streak__flame ${flare ? 'flare' : ''}`}>🔥</span>
      <div className="mi-streak__dots" aria-hidden>
        {Array.from({ length: 7 }, (_, i) => <i key={i} className={i < days ? 'on' : ''} />)}
      </div>
      <button onClick={checkIn}>Check in</button>
      <small>{days} day streak</small>
    </div>
  );
}

/* 19 — Command palette */
function CommandTile() {
  const commands = [
    { n: 'New file', k: '⌘N' }, { n: 'Invite team', k: '⌘I' }, { n: 'Settings', k: '⌘,' },
    { n: 'Toggle theme', k: '⌘T' }, { n: 'Export', k: '⌘E' },
  ];
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const list = commands.filter((c) => c.n.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="mi-cmd">
      <button onClick={() => setOpen(!open)}>⌘K Command</button>
      {open && (
        <div className="mi-cmd__box" role="dialog" aria-label="Command palette">
          <input autoFocus placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} />
          <ul>
            {list.map((c) => <li key={c.n}><span>{c.n}</span><kbd>{c.k}</kbd></li>)}
            {list.length === 0 && <li><span>No results</span></li>}
          </ul>
        </div>
      )}
    </div>
  );
}

/* 20 — Swipe to delete */
function SwipeTile() {
  const [rows, setRows] = useState([
    { n: 'Standup', t: '9:41' }, { n: 'Invoice 204', t: '8:15' }, { n: 'Q3 roadmap', t: 'Tue' },
  ]);
  return (
    <div className="mi-swipe">
      {rows.length === 0 && <small>All clear</small>}
      {rows.map((r) => (
        <div key={r.n} className="mi-swipe__row">
          <span>{r.n} · {r.t}</span>
          <button aria-label={`Delete ${r.n}`} onClick={() => setRows((x) => x.filter((y) => y.n !== r.n))}>Delete</button>
        </div>
      ))}
    </div>
  );
}

export default function MicroInteractions() {
  const [dark, setDark] = useState(false);
  return (
    <div className={`mi-frame ${dark ? 'mi-frame--dark' : ''}`}>
      <div className="mi-frame__top">
        <span className="mi-frame__avatar" aria-hidden>🎨</span>
        <span className="mi-frame__handle">@daily_ui_lab</span>
        <span className="mi-frame__chip">Animations</span>
        <button className="mi-frame__theme" onClick={() => setDark(!dark)}
          aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}>
          {dark ? '☀️' : '🌙'}
        </button>
      </div>
      <h2 className="mi-frame__title"><strong>20</strong> Micro-interactions</h2>
      <p className="mi-frame__sub">Learn with engaging visual lessons</p>
      <div className="mi-grid">
        <Tile name="Accordion" caption="One opens, one closes"><AccordionTile /></Tile>
        <Tile name="Bell ring" caption="Swings, badge counts"><BellTile /></Tile>
        <Tile name="Liquid tabs" caption="Blob stretches across"><LiquidTabsTile /></Tile>
        <Tile name="Dynamic island" caption="Pill grows into a player"><IslandTile /></Tile>
        <Tile name="Velocity slider" caption="Bubble leans with speed"><VelocitySliderTile /></Tile>
        <Tile name="Voice record" caption="Bars follow your voice"><VoiceTile /></Tile>
        <Tile name="Reaction pick" caption="Fans out, one lands"><ReactionTile /></Tile>
        <Tile name="Toast stack" caption="Fans out on hover"><ToastTile /></Tile>
        <Tile name="Pull to refresh" caption="Pull, release, new row"><RefreshTile /></Tile>
        <Tile name="Drag to reorder" caption="Neighbours make room"><ReorderTile /></Tile>
        <Tile name="Pattern unlock" caption="Draw it, the lock opens"><PatternTile /></Tile>
        <Tile name="Undo countdown" caption="A ring you can rewind"><UndoTile /></Tile>
        <Tile name="Slide to confirm" caption="Elastic thumb snaps"><SlideConfirmTile /></Tile>
        <Tile name="Typing bubble" caption="Dots become the reply"><TypingTile /></Tile>
        <Tile name="Tilt card" caption="Leans in, glare follows"><TiltTile /></Tile>
        <Tile name="Long-press menu" caption="Squeeze, then it pops"><LongPressTile /></Tile>
        <Tile name="Battery charge" caption="Liquid rises to full"><BatteryTile /></Tile>
        <Tile name="Streak flame" caption="Flame flares, day lands"><StreakTile /></Tile>
        <Tile name="Command palette" caption="Filters as you type"><CommandTile /></Tile>
        <Tile name="Swipe to delete" caption="Resists, then it's gone"><SwipeTile /></Tile>
      </div>
      <p className="mi-frame__cta">Comment “CODE” for the full code</p>
      <div className="mi-frame__bottom"><span>Learn &amp; build in the AI age</span><span>Daily UI Lab</span></div>
    </div>
  );
}
