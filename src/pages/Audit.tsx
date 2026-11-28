import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fmtDate, get } from '../lib/api';

interface Entry { id: string; at: string; actor: string; action: string; entity: string; entityId: string }
export default function Audit() {
  const [entity, setEntity] = useState('');
  const [page, setPage] = useState(1);
  const q = useQuery({ queryKey: ['audit', entity, page], queryFn: () => get<{ items: Entry[]; total: number; pageSize: number }>('/audit-logs', { entity: entity || undefined, page }) });
  const pages = q.data ? Math.max(1, Math.ceil(q.data.total / q.data.pageSize)) : 1;
  return (
    <>
      <h2>Nhật ký hoạt động</h2>
      <select value={entity} onChange={(e) => { setEntity(e.target.value); setPage(1); }}>
        <option value="">Tất cả đối tượng</option>
        {['Lead', 'Project', 'Document', 'Estimation', 'Approval', 'Proposal'].map((x) => <option key={x}>{x}</option>)}</select>
      <table><thead><tr><th>Thời gian</th><th>Người thực hiện</th><th>Hành động</th><th>Đối tượng</th></tr></thead>
        <tbody>{q.data?.items.map((e) => <tr key={e.id}><td>{fmtDate(e.at)}</td><td>{e.actor}</td><td>{e.action}</td><td>{e.entity} {e.entityId}</td></tr>)}</tbody></table>
      <p><button disabled={page <= 1} onClick={() => setPage(page - 1)}>Trang trước</button> {page}/{pages} <button disabled={page >= pages} onClick={() => setPage(page + 1)}>Trang sau</button></p>
    </>
  );
}
