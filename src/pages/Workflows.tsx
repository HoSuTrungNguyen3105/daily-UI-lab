import { useCallback } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, fmtDate, get } from '../lib/api';
import { useSocketEvent } from '../lib/socket';

interface Exec { id: string; workflow: string; status: 'RUNNING' | 'SUCCESS' | 'ERROR' | 'WAITING'; startedAt: string; durationMs?: number; error?: string; projectId?: string }
export default function Workflows() {
  const qc = useQueryClient();
  const list = useQuery({ queryKey: ['executions'], queryFn: () => get<Exec[]>('/workflows/executions') });
  const refresh = useCallback(() => { qc.invalidateQueries({ queryKey: ['executions'] }); }, [qc]);
  useSocketEvent('workflow:update', refresh);
  const retry = useMutation({ mutationFn: (id: string) => api.post(`/workflows/executions/${id}/retry`), onSuccess: refresh });
  return (
    <>
      <h2>Workflow n8n</h2>
      <p className="muted">Cập nhật theo thời gian thực.</p>
      <table><thead><tr><th>Workflow</th><th>Trạng thái</th><th>Bắt đầu</th><th>Thời lượng</th><th>Lỗi</th><th></th></tr></thead>
        <tbody>{list.data?.map((x) => <tr key={x.id}><td>{x.workflow}</td><td>{x.status}</td><td>{fmtDate(x.startedAt)}</td>
          <td>{x.durationMs != null ? `${(x.durationMs / 1000).toFixed(1)}s` : '—'}</td><td className="error">{x.error}</td>
          <td>{x.status === 'ERROR' && <button onClick={() => retry.mutate(x.id)}>Chạy lại</button>}</td></tr>)}
          {list.data?.length === 0 && <tr><td colSpan={6} className="muted">Chưa có lần chạy nào.</td></tr>}</tbody></table>
    </>
  );
}
