import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { copyText } from '../../lib/lab/helpers';
import { CONCEPTS, previewKind } from '../../lib/lab/concepts';
import { conceptCode } from '../../lib/lab/conceptCode';
import MicroInteractions from '../../components/lab/MicroInteractions';
import './concept-detail.css';

type CodeTab = 'html' | 'css' | 'js';
const TABS: Array<{ key: CodeTab; label: string }> = [
  { key: 'html', label: 'index.html' },
  { key: 'css', label: 'style.css' },
  { key: 'js', label: 'script.js' },
];
const POPUP_KEY = 'dul-concepts-pass-popup-dismissed';

/** Demo chung cho các concept chưa có demo riêng: ô xem trước lớn theo danh mục + nút chuyển theme. */
function GenericDemo({ slug }: { slug: string }) {
  const c = CONCEPTS.find((x) => x.id === slug)!;
  const [dark, setDark] = useState(false);
  const [plays, setPlays] = useState(0);
  return (
    <div className={`cd-generic ${dark ? 'cd-generic--dark' : ''}`}>
      <div className="mi-frame__top">
        <span className="mi-frame__avatar" aria-hidden>🎨</span>
        <span className="mi-frame__handle">@daily_ui_lab</span>
        <span className="mi-frame__chip">{c.category}</span>
        <button className="mi-frame__theme" onClick={() => setDark(!dark)}
          aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}>
          {dark ? '☀️' : '🌙'}
        </button>
      </div>
      <h2 className="mi-frame__title">{c.title}</h2>
      <p className="mi-frame__sub">Learn with engaging visual lessons</p>
      <div className={`cx-pv cx-pv--${previewKind(c.category)} cd-generic__stage`}>
        <b /><span /><span /><em />
      </div>
      <button className="cd-generic__play" onClick={() => setPlays((p) => p + 1)}>
        ▶ Replay demo{plays > 0 ? ` · ${plays}` : ''}
      </button>
      <p className="mi-frame__cta">Comment “CODE” for the full code</p>
      <div className="mi-frame__bottom"><span>Learn &amp; build in the AI age</span><span>Daily UI Lab</span></div>
    </div>
  );
}

export default function ConceptDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const concept = CONCEPTS.find((c) => c.id === slug);
  const [tab, setTab] = useState<CodeTab>('html');
  const [snack, setSnack] = useState(false);
  const [showPopup, setShowPopup] = useState(false);

  // Popup Pass định kỳ như trang gốc: hiện sau ~45 giây ở lại trang, đóng được bằng X / Not Now.
  useEffect(() => {
    if (sessionStorage.getItem(POPUP_KEY)) return;
    const t = setTimeout(() => setShowPopup(true), 45000);
    return () => clearTimeout(t);
  }, [slug]);
  const dismissPopup = () => {
    setShowPopup(false);
    try { sessionStorage.setItem(POPUP_KEY, '1'); } catch { /* bỏ qua */ }
  };

  const siblings = useMemo(
    () => (concept ? CONCEPTS.filter((c) => c.category === concept.category) : []),
    [concept],
  );
  const index = concept ? siblings.findIndex((c) => c.id === concept.id) : -1;
  const prev = index > 0 ? siblings[index - 1] : null;
  const next = index >= 0 && index < siblings.length - 1 ? siblings[index + 1] : null;
  const code = useMemo(() => (concept ? conceptCode(concept) : null), [concept]);

  if (!concept || !code) {
    return (
      <div className="cx-page">
        <button className="cd-back" onClick={() => navigate('/concepts')}>←</button>
        <div className="cx-empty"><h3>Không tìm thấy concept này</h3><p>Quay lại danh sách Concepts.</p></div>
      </div>
    );
  }

  const copyCode = async () => {
    if (await copyText(code[tab])) {
      setSnack(true); setTimeout(() => setSnack(false), 2200);
    }
  };

  return (
    <div className="cx-page cd-page">
      {/* Hàng tiêu đề: back + H1 + danh mục | Previous · vị trí · Next */}
      <div className="cd-head">
        <button className="cd-back" aria-label="Quay lại danh sách Concepts"
          onClick={() => navigate('/concepts')}>←</button>
        <div className="cd-head__title">
          <h1>{concept.title}</h1>
          <Link className="cd-head__cat"
            to={`/concepts?category=${encodeURIComponent(concept.category)}`}>
            {concept.category}
          </Link>
        </div>
        <div className="cd-nav" aria-label="Điều hướng concept trong cùng danh mục">
          <button disabled={!prev} aria-label="Previous concept"
            onClick={() => prev && navigate(`/concepts/${prev.id}`)}>←</button>
          <span>{index + 1}/{siblings.length}</span>
          <button disabled={!next} aria-label="Next concept"
            onClick={() => next && navigate(`/concepts/${next.id}`)}>→</button>
        </div>
      </div>

      {/* Hai cột: demo tương tác | cửa sổ code */}
      <div className="cd-cols">
        <div className="cd-demo">
          {concept.id === '20-micro-interactions'
            ? <MicroInteractions />
            : <GenericDemo slug={concept.id} />}
        </div>

        <div className="cd-code">
          <div className="cd-code__bar">
            <div className="cd-code__tabs" role="tablist" aria-label="File mã nguồn">
              {TABS.map((t) => (
                <button key={t.key} role="tab" aria-selected={tab === t.key}
                  className={tab === t.key ? 'on' : ''} onClick={() => setTab(t.key)}>
                  {t.label}
                </button>
              ))}
            </div>
            <button className="cd-code__copy" onClick={copyCode}>⧉ Copy</button>
          </div>
          <pre className="cd-code__body"><code>{code[tab]}</code></pre>
        </div>
      </div>

      {snack && <div className="cd-snack" role="status">✓ Code is copied!</div>}

      {showPopup && (
        <div className="cd-popup" role="dialog" aria-modal="true" aria-label="Lab Pass">
          <div className="cd-popup__box">
            <button className="cd-popup__close" aria-label="Đóng" onClick={dismissPopup}>✕</button>
            <div className="cd-popup__art" aria-hidden>🎓</div>
            <h2>You’re on a roll!</h2>
            <p>Unlock interactive lessons, certificates &amp; projects with Lab Pass.</p>
            <div className="cd-popup__actions">
              <button className="cx-btn cx-btn--pass" onClick={dismissPopup}>Get Lab Pass</button>
              <button className="cx-btn cx-btn--ghost" onClick={dismissPopup}>Not Now</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
