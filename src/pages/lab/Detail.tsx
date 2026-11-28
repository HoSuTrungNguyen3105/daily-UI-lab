import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CodeBlock, EmptyState, FavoriteButton, StatusBadge } from '../../components/lab/ui';
import { aiPromptFor, copyText } from '../../lib/lab/api';
import { ComponentPreview } from '../../lib/lab/previews';
import { findComponent, useLabState, useToggleFavorite } from '../../lib/lab/store';

export default function Detail() {
  const { id } = useParams();
  const s = useLabState();
  const toggleFav = useToggleFavorite();
  const c = id ? findComponent(s, id) : undefined;
  const [tab, setTab] = useState<'jsx' | 'css' | 'usage'>('jsx');
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [resetKey, setResetKey] = useState(0);
  const [copied, setCopied] = useState('');
  const [full, setFull] = useState(false);

  if (!c) return <div className="page"><EmptyState title="Không tìm thấy component">Component có thể đã bị xóa. <Link to="/daily-ui-lab/gallery">Quay lại thư viện</Link></EmptyState></div>;
  const isFav = s.favorites.includes(c.id);
  const flash = (k: string) => { setCopied(k); setTimeout(() => setCopied(''), 1500); };

  return (
    <div className="page">
      <p className="muted"><Link to="/daily-ui-lab/gallery">← Thư viện</Link></p>
      <header className="detail-head">
        <div>
          <h1>{c.name}</h1>
          <p className="muted">{c.description}</p>
          <div className="card__meta">
            <span className="chip">{c.category}</span><span className="chip chip--ghost">{c.animationType}</span>
            <span className="chip chip--ghost">{c.framework}</span><StatusBadge status={c.status} />
          </div>
        </div>
        <div className="detail-actions">
          <FavoriteButton id={c.id} active={isFav} onToggle={toggleFav} />
          <button className="btn" onClick={async () => { if (await copyText(`${c.jsxCode}\n\n/* --- CSS --- */\n${c.cssCode}`)) flash('all'); }}>{copied === 'all' ? 'Đã chép ✓' : 'Chép toàn bộ mã'}</button>
          <button className="btn btn--ghost" onClick={async () => { if (await copyText(aiPromptFor(c))) flash('prompt'); }}>{copied === 'prompt' ? 'Đã chép ✓' : 'Chép prompt tích hợp AI'}</button>
        </div>
      </header>

      <section className={`stage ${full ? 'stage--full' : ''}`}>
        <div className="stage__bar">
          <span>Xem trước trực tiếp</span>
          <div className="stage__tools">
            <button className={viewport === 'desktop' ? 'on' : ''} onClick={() => setViewport('desktop')}>Desktop</button>
            <button className={viewport === 'mobile' ? 'on' : ''} onClick={() => setViewport('mobile')}>Mobile</button>
            <button onClick={() => setResetKey((k) => k + 1)}>↺ Đặt lại</button>
            <button onClick={() => setFull(!full)}>{full ? 'Thu nhỏ' : 'Toàn màn hình'}</button>
          </div>
        </div>
        <div className={`stage__frame stage__frame--${viewport}`} key={resetKey}>
          <ComponentPreview component={c} large />
        </div>
      </section>

      <section className="detail-grid">
        <div>
          <div className="tabs" role="tablist">
            <button className={tab === 'jsx' ? 'on' : ''} onClick={() => setTab('jsx')}>React / JSX</button>
            <button className={tab === 'css' ? 'on' : ''} onClick={() => setTab('css')}>CSS</button>
            <button className={tab === 'usage' ? 'on' : ''} onClick={() => setTab('usage')}>Cách dùng</button>
          </div>
          {tab === 'jsx' && <CodeBlock title="Component" language="jsx" code={c.jsxCode} />}
          {tab === 'css' && <CodeBlock title="Styles" language="css" code={c.cssCode} />}
          {tab === 'usage' && (
            <div className="usage">
              <h3>Cài đặt</h3>
              <p>{c.dependencies.length === 0 ? 'Không cần thêm dependency nào. Chép JSX và CSS vào dự án React của bạn là dùng được.' : <>Cài thêm: <code>{c.dependencies.join(', ')}</code></>}</p>
              <h3>Ví dụ dùng</h3>
              <CodeBlock title="Usage" language="jsx" code={c.usageExample} />
              <h3>Hành vi responsive</h3>
              <p>Xem trước ở chế độ Mobile/Desktop ở khung trên để kiểm tra. Component dùng đơn vị linh hoạt và không phụ thuộc breakpoint của trang chứa.</p>
            </div>
          )}
        </div>
        <aside className="detail-side">
          <h3>Thông tin</h3>
          <dl>
            <dt>Tạo bởi</dt><dd>{c.generatedBy}</dd>
            <dt>Ngày tạo</dt><dd>{new Date(c.createdAt).toLocaleString('vi-VN')}</dd>
            {c.publishedAt && <><dt>Xuất bản</dt><dd>{new Date(c.publishedAt).toLocaleString('vi-VN')}</dd></>}
            <dt>Lượt yêu thích</dt><dd>{c.favoritesCount + (isFav ? 1 : 0)}</dd>
            <dt>Tags</dt><dd>{c.tags.join(', ') || '—'}</dd>
            <dt>Dependencies</dt><dd>{c.dependencies.join(', ') || 'Không có'}</dd>
          </dl>
          <Link className="btn btn--ghost" to={`/daily-ui-lab/playground?id=${c.id}`}>Mở trong Playground →</Link>
        </aside>
      </section>
    </div>
  );
}
