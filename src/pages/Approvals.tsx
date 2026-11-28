import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, errMsg, fmtDate, fmtMoney, get } from '../lib/api';
import { useAuth } from '../lib/auth';
import { can } from '../lib/rbac';
import type { Money } from '../lib/types';

interface Approval { id: string; status: string; requestedAt: string; project: { id: string; name: string }; total?: Money; riskLevel?: string; decidedBy?: string }
export default function Approvals() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const list = useQuery({ queryKey: ['approvals'], queryFn: () => get<Approval[]>('/approvals') });
  const [comments, setComments] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  const decide = useMutation({
    mutationFn: (v: { id: string; decision: 'APPROVED' | 'REJECTED' }) => api.post(`/approvals/${v.id}/decision`, { decision: v.decision, comment: comments[v.id] ?? '' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['approvals'] }), onError: (e) => setError(errMsg(e)),
  });
  const canDecide = can(user?.role, 'approval:decide');
  return (
    <>
      <h2>Trung tâm phê duyệt</h2>
      <p className="muted">Chỉ con người phê duyệt dự án. AI không có quyền quyết định bước này.</p>
      {error && <p className="error">{error}</p>}
      <table><thead><tr><th>Dự án</th><th>Tổng giá</th><th>Rủi ro</th><th>Gửi lúc</th><th>Trạng thái</th><th></th></tr></thead>
        <tbody>{list.data?.map((a) => <tr key={a.id}>
          <td><Link to={`/projects/${a.project.id}`}>{a.project.name}</Link></td><td>{fmtMoney(a.total)}</td><td>{a.riskLevel ?? '—'}</td>
          <td>{fmtDate(a.requestedAt)}</td><td>{a.status}</td>
          <td>{a.status === 'PENDING' && canDecide && (<>
            <input placeholder="Nhận xét" value={comments[a.id] ?? ''} onChange={(e) => setComments({ ...comments, [a.id]: e.target.value })} />
            <button onClick={() => decide.mutate({ id: a.id, decision: 'APPROVED' })}>Duyệt</button>{' '}
            <button className="danger" onClick={() => decide.mutate({ id: a.id, decision: 'REJECTED' })}>Từ chối</button></>)}</td></tr>)}
          {list.data?.length === 0 && <tr><td colSpan={6} className="muted">Không có yêu cầu phê duyệt nào.</td></tr>}</tbody></table>
    </>
  );
}
