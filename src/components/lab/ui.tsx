import { useState } from 'react';
import { Link } from 'react-router-dom';
import { copyText } from '../../lib/lab/api';
import { ComponentPreview } from '../../lib/lab/previews';
import { STATUS_LABEL, type UiComponent } from '../../lib/lab/types';

export function StatusBadge({ status }: { status: UiComponent['status'] }) {
  return <span className={`badge st-${status}`}>{STATUS_LABEL[status]}</span>;
}

export function FavoriteButton({ id, active, onToggle }: { id: string; active: boolean; onToggle: (id: string) => void }) {
  return (
    <button className={`fav-btn ${active ? 'on' : ''}`} aria-pressed={active} aria-label={active ? 'Bỏ yêu thích' : 'Thêm vào yêu thích'}
      onClick={(e) => { e.preventDefault(); onToggle(id); }}>
      {active ? '♥' : '♡'}
    </button>
  );
}

export function ComponentCard({ c, isFavorite, onToggleFavorite }: { c: UiComponent; isFavorite: boolean; onToggleFavorite: (id: string) => void }) {
  return (
    <article className="card">
      <Link to={`/daily-ui-lab/components/${c.id}`} className="card__preview" aria-label={`Mở ${c.name}`}>
        <ComponentPreview component={c} />
      </Link>
      <div className="card__body">
        <div className="card__head">
          <Link to={`/daily-ui-lab/components/${c.id}`} className="card__name">{c.name}</Link>
          <FavoriteButton id={c.id} active={isFavorite} onToggle={onToggleFavorite} />
        </div>
        <p className="card__desc">{c.description}</p>
        <div className="card__meta">
          <span className="chip">{c.category}</span>
          <span className="chip chip--ghost">{c.animationType}</span>
          <StatusBadge status={c.status} />
        </div>
        <div className="card__foot">
          <span>{new Date(c.createdAt).toLocaleDateString('vi-VN')}</span>
          <span>♥ {c.favoritesCount + (isFavorite ? 1 : 0)}</span>
          <span>{c.generatedBy}</span>
        </div>
      </div>
    </article>
  );
}

export function CodeBlock({ title, code, language }: { title: string; code: string; language: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="codeblock">
      <div className="codeblock__head"><span>{title} · {language}</span>
        <button className="btn btn--small" onClick={async () => { if (await copyText(code)) { setCopied(true); setTimeout(() => setCopied(false), 1500); } }}>
          {copied ? 'Đã chép ✓' : 'Chép mã'}
        </button>
      </div>
      <pre><code>{code}</code></pre>
    </div>
  );
}

export function EmptyState({ title, children }: { title: string; children?: React.ReactNode }) {
  return <div className="empty"><h3>{title}</h3>{children && <div className="muted">{children}</div>}</div>;
}
