import { Link } from 'react-router-dom';
import { ComponentCard, EmptyState } from '../../components/lab/ui';
import { allComponents, useLabState, useToggleFavorite } from '../../lib/lab/store';

export default function Favorites() {
  const s = useLabState();
  const toggleFav = useToggleFavorite();
  const favs = allComponents(s).filter((c) => s.favorites.includes(c.id));
  return (
    <div className="page">
      <header className="page-head"><h1>Yêu thích</h1><p className="muted">{favs.length} component đã lưu trên trình duyệt này.</p></header>
      {favs.length === 0 ? (
        <EmptyState title="Chưa có component yêu thích nào">Bấm ♡ trên bất kỳ thẻ component nào trong <Link to="/daily-ui-lab/gallery">thư viện</Link> để lưu vào đây.</EmptyState>
      ) : (
        <div className="grid">{favs.map((c) => <ComponentCard key={c.id} c={c} isFavorite onToggleFavorite={toggleFav} />)}</div>
      )}
    </div>
  );
}
