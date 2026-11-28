import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ComponentCard, EmptyState } from '../../components/lab/ui';
import { ComponentPreview } from '../../lib/lab/previews';
import { allComponents, useLabState, useToggleFavorite } from '../../lib/lab/store';

export default function Discover() {
  const s = useLabState();
  const toggleFav = useToggleFavorite();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const all = useMemo(() => allComponents(s).filter((c) => c.status === 'published'), [s]);
  const today = all[all.length - 1];
  const featured = [...all].sort((a, b) => b.favoritesCount - a.favoritesCount).slice(0, 3);
  const recent = [...all].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)).slice(0, 6);
  const categories = [...new Set(all.map((c) => c.category))];
  const results = q.trim() ? all.filter((c) => `${c.name} ${c.description} ${c.tags.join(' ')}`.toLowerCase().includes(q.toLowerCase())) : null;

  return (
    <div className="page">
      <section className="hero">
        <div className="hero__text">
          <p className="eyebrow">AI-Powered Creative Component Studio</p>
          <h1>Mỗi ngày một component<br />đẹp — sẵn sàng dùng ngay.</h1>
          <p className="muted">Khám phá thư viện component React do AI sáng tạo: xem trước trực tiếp, mở mã nguồn, chép về dự án của bạn trong vài giây.</p>
          <div className="hero__actions">
            <Link className="btn" to="/daily-ui-lab/gallery">Vào thư viện</Link>
            <Link className="btn btn--ghost" to="/daily-ui-lab/playground">Mở Playground</Link>
            <Link className="btn btn--ghost" to="/daily-ui-lab/generator">Tạo bằng AI</Link>
          </div>
          <label className="hero__search">
            <span aria-hidden>⌕</span>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm component… (ví dụ: nút, thẻ, loader)" aria-label="Tìm component" />
          </label>
        </div>
        {today && (
          <Link to={`/daily-ui-lab/components/${today.id}`} className="hero__today">
            <span className="eyebrow">Sáng tạo mới nhất</span>
            <ComponentPreview component={today} large />
            <strong>{today.name}</strong>
            <span className="muted">{today.category} · {today.animationType}</span>
          </Link>
        )}
      </section>

      {results ? (
        <section>
          <h2>Kết quả cho “{q}” ({results.length})</h2>
          {results.length === 0 ? <EmptyState title="Không tìm thấy component nào">Thử từ khóa khác, hoặc tạo mới trong AI Generator.</EmptyState> : (
            <div className="grid">{results.map((c) => <ComponentCard key={c.id} c={c} isFavorite={s.favorites.includes(c.id)} onToggleFavorite={toggleFav} />)}</div>
          )}
        </section>
      ) : (
        <>
          <section>
            <div className="section-head"><h2>Nổi bật</h2><Link to="/daily-ui-lab/gallery">Xem tất cả →</Link></div>
            <div className="grid">{featured.map((c) => <ComponentCard key={c.id} c={c} isFavorite={s.favorites.includes(c.id)} onToggleFavorite={toggleFav} />)}</div>
          </section>
          <section>
            <div className="section-head"><h2>Mới xuất bản</h2><Link to="/daily-ui-lab/daily">Sáng tạo hằng ngày →</Link></div>
            <div className="grid">{recent.map((c) => <ComponentCard key={c.id} c={c} isFavorite={s.favorites.includes(c.id)} onToggleFavorite={toggleFav} />)}</div>
          </section>
          <section>
            <h2>Danh mục sáng tạo</h2>
            <div className="cat-row">
              {categories.map((cat) => (
                <button key={cat} className="cat-chip" onClick={() => navigate(`/daily-ui-lab/gallery?category=${encodeURIComponent(cat)}`)}>
                  {cat}<small>{all.filter((c) => c.category === cat).length} component</small>
                </button>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
