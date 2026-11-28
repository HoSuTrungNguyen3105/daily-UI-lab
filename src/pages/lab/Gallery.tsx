import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ComponentCard, EmptyState } from '../../components/lab/ui';
import { CATEGORIES } from '../../lib/lab/types';
import { allComponents, useLabState, useToggleFavorite } from '../../lib/lab/store';

type Sort = 'newest' | 'popular' | 'favorites';

export default function Gallery() {
  const s = useLabState();
  const toggleFav = useToggleFavorite();
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState('');
  const [framework] = useState('React');
  const [animation, setAnimation] = useState('');
  const [sort, setSort] = useState<Sort>('newest');
  const category = params.get('category') ?? '';

  const all = useMemo(() => allComponents(s).filter((c) => c.status === 'published' || c.status === 'approved'), [s]);
  const animations = [...new Set(all.map((c) => c.animationType))];
  const list = useMemo(() => {
    let out = all.filter((c) =>
      (!category || c.category === category) && (!animation || c.animationType === animation) &&
      c.framework === framework &&
      (!q.trim() || `${c.name} ${c.description} ${c.tags.join(' ')}`.toLowerCase().includes(q.toLowerCase())));
    if (sort === 'newest') out = [...out].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
    if (sort === 'popular') out = [...out].sort((a, b) => b.favoritesCount - a.favoritesCount);
    if (sort === 'favorites') out = [...out].sort((a, b) => Number(s.favorites.includes(b.id)) - Number(s.favorites.includes(a.id)) || b.favoritesCount - a.favoritesCount);
    return out;
  }, [all, category, animation, framework, q, sort, s.favorites]);

  return (
    <div className="page">
      <header className="page-head"><h1>Thư viện component</h1><p className="muted">{list.length} component — xem trước trực tiếp ngay trên thẻ.</p></header>
      <div className="filters">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm theo tên, mô tả, tag…" aria-label="Tìm component" />
        <select value={category} onChange={(e) => setParams(e.target.value ? { category: e.target.value } : {})} aria-label="Lọc danh mục">
          <option value="">Mọi danh mục</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={animation} onChange={(e) => setAnimation(e.target.value)} aria-label="Lọc loại hiệu ứng">
          <option value="">Mọi hiệu ứng</option>
          {animations.map((a) => <option key={a} value={a}>{a}</option>)}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} aria-label="Sắp xếp">
          <option value="newest">Mới nhất</option>
          <option value="popular">Phổ biến nhất</option>
          <option value="favorites">Yêu thích của tôi trước</option>
        </select>
      </div>
      {list.length === 0 ? (
        <EmptyState title="Không có component khớp bộ lọc">Đổi từ khóa/bộ lọc, hoặc tạo component mới trong AI Generator.</EmptyState>
      ) : (
        <div className="grid">{list.map((c) => <ComponentCard key={c.id} c={c} isFavorite={s.favorites.includes(c.id)} onToggleFavorite={toggleFav} />)}</div>
      )}
    </div>
  );
}
