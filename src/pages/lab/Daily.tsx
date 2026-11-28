import { Link } from 'react-router-dom';
import { ComponentCard, EmptyState, StatusBadge } from '../../components/lab/ui';
import { allComponents, removeGenerated, updateComponent, useLabState, useToggleFavorite } from '../../lib/lab/store';

export default function Daily() {
  const s = useLabState();
  const toggleFav = useToggleFavorite();
  const generated = allComponents(s).filter((c) => c.source === 'generated');
  const pending = generated.filter((c) => c.status === 'pending_review');
  const published = generated.filter((c) => c.status === 'published');
  const others = generated.filter((c) => !['pending_review', 'published'].includes(c.status));

  const decide = (id: string, ok: boolean) => {
    if (ok) updateComponent(id, s.settings.autoPublish ? { status: 'published', publishedAt: new Date().toISOString() } : { status: 'approved' });
    else updateComponent(id, { status: 'rejected' });
  };

  return (
    <div className="page">
      <header className="page-head">
        <h1>Sáng tạo hằng ngày</h1>
        <p className="muted">Component do pipeline tạo (AI Generator / tự động hóa) sinh ra. Luồng mặc định: Tạo → Kiểm tra → <strong>Chờ duyệt</strong> → Duyệt → Xuất bản.</p>
      </header>

      <section>
        <h2>Chờ duyệt ({pending.length})</h2>
        {pending.length === 0 ? <EmptyState title="Không có component nào đang chờ duyệt">Vào AI Generator để tạo component đầu tiên của hôm nay.</EmptyState> : (
          <div className="review-list">
            {pending.map((c) => (
              <article key={c.id} className="review-item">
                <div className="review-item__info">
                  <Link to={`/daily-ui-lab/components/${c.id}`}><strong>{c.name}</strong></Link>
                  <span className="muted">{c.description}</span>
                  <span className="muted">{c.category} · {c.generatedBy} · {new Date(c.createdAt).toLocaleString('vi-VN')}</span>
                </div>
                <div className="review-item__actions">
                  <button className="btn" onClick={() => decide(c.id, true)}>{s.settings.autoPublish ? 'Duyệt & xuất bản' : 'Duyệt'}</button>
                  <button className="btn btn--ghost" onClick={() => decide(c.id, false)}>Từ chối</button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {generated.filter((c) => c.status === 'approved').length > 0 && (
        <section>
          <h2>Đã duyệt, chưa xuất bản</h2>
          <div className="review-list">
            {generated.filter((c) => c.status === 'approved').map((c) => (
              <article key={c.id} className="review-item">
                <div className="review-item__info"><Link to={`/daily-ui-lab/components/${c.id}`}><strong>{c.name}</strong></Link><span className="muted">{c.category}</span></div>
                <div className="review-item__actions">
                  <button className="btn" onClick={() => updateComponent(c.id, { status: 'published', publishedAt: new Date().toISOString() })}>Xuất bản</button>
                  <button className="btn btn--ghost" onClick={() => removeGenerated(c.id)}>Xóa</button>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      <section>
        <div className="section-head"><h2>Đã xuất bản từ pipeline ({published.length})</h2><Link to="/daily-ui-lab/gallery">Xem trong thư viện →</Link></div>
        {published.length === 0 ? <EmptyState title="Chưa có component nào từ pipeline được xuất bản" /> : (
          <div className="grid">{published.map((c) => <ComponentCard key={c.id} c={c} isFavorite={s.favorites.includes(c.id)} onToggleFavorite={toggleFav} />)}</div>
        )}
      </section>

      {others.length > 0 && (
        <section>
          <h2>Khác</h2>
          <div className="review-list">
            {others.map((c) => (
              <article key={c.id} className="review-item">
                <div className="review-item__info"><strong>{c.name}</strong><span className="muted">{c.description}</span></div>
                <StatusBadge status={c.status} />
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
