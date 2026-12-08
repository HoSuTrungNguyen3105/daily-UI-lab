import { useEffect, useMemo, useState } from 'react';
import { copyText } from '../../lib/lab/helpers';
import {
  CONCEPT_CATEGORIES, CONCEPTS, previewKind,
  type Concept, type ConceptFramework,
} from '../../lib/lab/concepts';
import './concepts.css';

const FIRST = 24; // trang gốc hiện 24 thẻ đầu
const STEP = 16; // mỗi lần Load More thêm 16
const FAV_KEY = 'dul-concepts-favorites';

type FrameworkFilter = 'all' | ConceptFramework;

const FRAMEWORKS: Array<{ key: FrameworkFilter; label: string }> = [
  { key: 'all', label: 'All' },
  { key: 'native', label: 'Native (HTML / CSS / JS)' },
  { key: 'react', label: 'React' },
];

/** Mini-UI vẽ bằng CSS trong ô preview vuông 1:1 — thay cho ảnh chụp của trang gốc. */
function ConceptPreview({ c, index }: { c: Concept; index: number }) {
  const kind = previewKind(c.category);
  const hue = (index * 47) % 360;
  return (
    <div className={`cx-pv cx-pv--${kind}`} style={{ ['--cx-hue' as string]: hue }} aria-hidden>
      {kind === 'sidebar' && (<>
        <div className="cx-pv__side"><i /><i /><i /><i /></div>
        <div className="cx-pv__main"><b /><span /><span /><span /></div>
      </>)}
      {kind === 'table' && (<div className="cx-pv__rows">
        <b /><span /><span /><span /><span />
      </div>)}
      {kind === 'modal' && (<>
        <div className="cx-pv__dim" />
        <div className="cx-pv__box"><b /><span /><span /><em /></div>
      </>)}
      {kind === 'form' && (<div className="cx-pv__box cx-pv__box--form">
        <div className="cx-pv__avatar" /><b /><span /><span /><em />
      </div>)}
      {kind === 'chart' && (<>
        <div className="cx-pv__bars"><i style={{ height: '38%' }} /><i style={{ height: '64%' }} /><i style={{ height: '48%' }} /><i style={{ height: '82%' }} /><i style={{ height: '58%' }} /></div>
        <b /><span />
      </>)}
      {kind === 'grid' && (<div className="cx-pv__tiles"><i /><i /><i /><i /><i /><i /></div>)}
      {kind === 'mobile' && (<div className="cx-pv__phone"><b /><span /><span /><em /></div>)}
      {kind === 'chat' && (<div className="cx-pv__chat">
        <span className="l" /><span className="r" /><span className="l" /><span className="r s" />
      </div>)}
      {kind === 'loader' && (<><div className="cx-pv__ring" /><b /><span /></>)}
      {kind === 'default' && (<><b /><span /><span /><em /></>)}
    </div>
  );
}

function ConceptCard({
  c, index, isFav, onToggleFav, onOpen, onCopy,
}: {
  c: Concept; index: number; isFav: boolean;
  onToggleFav: (id: string) => void; onOpen: (c: Concept) => void; onCopy: (c: Concept) => void;
}) {
  return (
    <article className="cx-card" onClick={() => onOpen(c)} title={c.title}>
      <div className="cx-card__preview">
        <ConceptPreview c={c} index={index} />
        {/* Action hiện khi hover — như yêu cầu: xem / chép / yêu thích */}
        <div className="cx-card__actions" onClick={(e) => e.stopPropagation()}>
          <button type="button" aria-label={`Xem ${c.title}`} title="Xem concept"
            onClick={() => onOpen(c)}>👁</button>
          <button type="button" aria-label={`Chép tên ${c.title}`} title="Chép tên concept"
            onClick={() => onCopy(c)}>⧉</button>
          <button type="button" className={isFav ? 'on' : ''} aria-label="Yêu thích" title="Yêu thích"
            aria-pressed={isFav} onClick={() => onToggleFav(c.id)}>{isFav ? '♥' : '♡'}</button>
        </div>
        <span className="cx-card__open">Mở concept →</span>
      </div>
      <div className="cx-card__body">
        <h2 className="cx-card__title">{c.title}</h2>
        <div className="cx-card__meta">
          <span className="cx-card__cat">{c.category}</span>
          {c.pass && <span className="cx-pass"><span className="cx-pass__logo">D</span>Lab Pass</span>}
        </div>
      </div>
    </article>
  );
}

export default function Concepts() {
  const [framework, setFramework] = useState<FrameworkFilter>('all');
  const [category, setCategory] = useState<string>('All');
  const [shown, setShown] = useState(FIRST);
  const [selected, setSelected] = useState<Concept | null>(null);
  const [notice, setNotice] = useState('');
  const [favorites, setFavorites] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem(FAV_KEY) || '[]'); } catch { return []; }
  });

  useEffect(() => { setShown(FIRST); }, [framework, category]);
  useEffect(() => {
    try { localStorage.setItem(FAV_KEY, JSON.stringify(favorites)); } catch { /* bỏ qua */ }
  }, [favorites]);

  const filtered = useMemo(() => CONCEPTS.filter((c) =>
    (framework === 'all' || c.framework === framework) &&
    (category === 'All' || c.category === category)), [framework, category]);
  const visible = filtered.slice(0, shown);

  const flash = (msg: string) => { setNotice(msg); setTimeout(() => setNotice(''), 2600); };
  const toggleFav = (id: string) =>
    setFavorites((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]));
  const copyConcept = async (c: Concept) => {
    if (await copyText(`${c.title} — ${c.category} (${c.framework === 'react' ? 'React' : 'HTML/CSS/JS'})`)) {
      flash(`Đã chép “${c.title}”`);
    }
  };

  return (
    <div className="cx-page">
      <h1 className="cx-sr">Concepts</h1>

      {/* Hàng lọc 1 — framework, giống trang gốc */}
      <div className="cx-fw" role="tablist" aria-label="Lọc theo framework">
        {FRAMEWORKS.map((f) => (
          <button key={f.key} role="tab" aria-selected={framework === f.key}
            className={`cx-fw__item ${framework === f.key ? 'on' : ''}`}
            onClick={() => setFramework(f.key)}>{f.label}</button>
        ))}
      </div>

      {/* Hàng lọc 2 — danh mục dạng pill */}
      <div className="cx-cats" aria-label="Lọc theo danh mục">
        {['All', ...CONCEPT_CATEGORIES].map((cat) => (
          <button key={cat} className={`cx-pill ${category === cat ? 'on' : ''}`}
            aria-pressed={category === cat} onClick={() => setCategory(cat)}>{cat}</button>
        ))}
      </div>

      <p className="cx-count">{filtered.length} concept{category !== 'All' ? ` · ${category}` : ''}{framework !== 'all' ? ` · ${framework === 'react' ? 'React' : 'Native'}` : ''}</p>

      {visible.length === 0 ? (
        <div className="cx-empty"><h3>Chưa có concept nào ở mục này</h3><p>Thử chọn danh mục hoặc framework khác.</p></div>
      ) : (
        <div className="cx-grid">
          {visible.map((c, i) => (
            <ConceptCard key={c.id} c={c} index={i} isFav={favorites.includes(c.id)}
              onToggleFav={toggleFav} onOpen={setSelected} onCopy={copyConcept} />
          ))}
        </div>
      )}

      {/* Khối nâng cấp — clone theo khối cuối sidebar của trang gốc */}
      <section className="cx-upgrade">
        <div className="cx-upgrade__icon" aria-hidden>🎓</div>
        <div className="cx-upgrade__text">
          <h2>Unlock the Full Power of Daily UI Lab</h2>
          <ul>
            <li>All learning materials</li>
            <li>Access to components and the AI Builder</li>
            <li>Complete design and dev roadmaps</li>
            <li>750 AI credits monthly</li>
          </ul>
        </div>
        <button className="cx-upgrade__btn" onClick={() => flash('Bản clone giao diện — gói Lab Pass chưa mở bán.')}>Upgrade Now</button>
      </section>

      {shown < filtered.length && (
        <div className="cx-more">
          <button className="cx-more__btn" onClick={() => setShown((n) => n + STEP)}>Load More</button>
        </div>
      )}

      {notice && <div className="cx-toast" role="status">{notice}</div>}

      {selected && (
        <div className="cx-modal" role="dialog" aria-modal="true" aria-label={selected.title}
          onClick={() => setSelected(null)}>
          <div className="cx-modal__box" onClick={(e) => e.stopPropagation()}>
            <button className="cx-modal__close" aria-label="Đóng" onClick={() => setSelected(null)}>✕</button>
            <ConceptPreview c={selected} index={CONCEPTS.indexOf(selected)} />
            <h2>{selected.title}</h2>
            <div className="cx-card__meta">
              <span className="cx-card__cat">{selected.category}</span>
              <span className="cx-chip">{selected.framework === 'react' ? 'React' : 'Native (HTML / CSS / JS)'}</span>
              {selected.pass && <span className="cx-pass"><span className="cx-pass__logo">D</span>Lab Pass</span>}
            </div>
            {selected.pass ? (
              <p className="cx-modal__note">Concept này thuộc gói <strong>Lab Pass</strong> trên trang gốc — bản clone chỉ hiện phần xem trước công khai, đúng như giao diện bên ngoài của mục trả phí.</p>
            ) : (
              <p className="cx-modal__note">Concept miễn phí — xem trước đầy đủ ở mức công khai như trang gốc.</p>
            )}
            <div className="cx-modal__actions">
              <button className="cx-btn" onClick={() => copyConcept(selected)}>⧉ Chép tên concept</button>
              <button className="cx-btn cx-btn--ghost" onClick={() => toggleFav(selected.id)}>
                {favorites.includes(selected.id) ? '♥ Đã yêu thích' : '♡ Yêu thích'}
              </button>
              {selected.pass && (
                <button className="cx-btn cx-btn--pass" onClick={() => flash('Bản clone giao diện — gói Lab Pass chưa mở bán.')}>Upgrade Now</button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
