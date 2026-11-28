import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ComponentCard, EmptyState, StatusBadge } from '../../components/lab/ui';
import { flowPushToGithub } from '../../lib/lab/flows';
import { allComponents, findComponent, removeGenerated, updateComponent, useLabState, useToggleFavorite } from '../../lib/lab/store';

export default function Daily() {
  const s = useLabState();
  const toggleFav = useToggleFavorite();
  const [msg, setMsg] = useState('');
  const generated = allComponents(s).filter((c) => c.source === 'generated');
  const pending = generated.filter((c) => c.status === 'pending_review');
  const published = generated.filter((c) => c.status === 'published');
  const others = generated.filter((c) => !['pending_review', 'published'].includes(c.status));

  const publish = async (id: string) => {
    updateComponent(id, { status: 'published', publishedAt: new Date().toISOString() });
    const c = findComponent(s, id);
    if (c && s.settings.autoPushOnApprove) {
      const r = await flowPushToGithub(s, { ...c, status: 'published' });
      setMsg(r.ok
        ? `Đã duyệt “${c.name}” và gửi yêu cầu đẩy lên GitHub ${s.settings.githubRepo}@${s.settings.githubBranch} qua n8n — push lên main sẽ kích hoạt deploy tự động.`
        : `Đã duyệt “${c.name}” (lưu ở client), nhưng chưa đẩy được GitHub: ${r.detail} Mục này đã vào hàng đợi ở trang Tự động hóa để gửi lại.`);
    } else if (c) {
      setMsg(`Đã xuất bản “${c.name}”. Tính năng tự đẩy GitHub đang tắt trong Cài đặt nên chưa gửi qua n8n.`);
    }
  };

  const decide = (id: string, ok: boolean) => {
    if (!ok) { updateComponent(id, { status: 'rejected' }); return; }
    if (s.settings.autoPublish) void publish(id);
    else updateComponent(id, { status: 'approved' });
  };

  return (
    <div className="page">
      <header className="page-head">
        <h1>Sáng tạo hằng ngày</h1>
        <p className="muted">Component do pipeline tạo (AI Generator / tự động hóa) sinh ra và <strong>lưu ở client</strong> (chưa có backend). Luồng: Tạo → Kiểm tra → <strong>Chờ duyệt</strong> → Duyệt → Xuất bản → tự đẩy lên GitHub <strong>{s.settings.githubRepo}@{s.settings.githubBranch}</strong> qua n8n → deploy tự động.</p>
      </header>
      {msg && <p className="notice notice--ok">{msg}</p>}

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
                  <button className="btn" onClick={() => void publish(c.id)}>Xuất bản & đẩy GitHub</button>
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
