import { ChangeEvent, useCallback, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, errMsg, fmtMoney, get } from '../lib/api';
import { useAuth } from '../lib/auth';
import { can } from '../lib/rbac';
import { useSocketEvent } from '../lib/socket';
import { Badge } from '../components/Badge';
import type { Money, Project, RunEvent } from '../lib/types';

const STAGES = [
  ['analysis', 'Phân tích yêu cầu'], ['architecture', 'Thiết kế giải pháp'], ['tasks', 'Chia task'],
  ['risks', 'Phân tích rủi ro'], ['estimation', 'Ước lượng'], ['pricing', 'Tính giá'], ['proposal', 'Tạo proposal'],
] as const;
type Stage = (typeof STAGES)[number][0];
const TABS = ['documents', ...STAGES.map((s) => s[0])] as const;

// Mỗi tab hiển thị dữ liệu do backend trả về (kết quả agent đã validate bằng schema).
function Artifact({ projectId, kind }: { projectId: string; kind: Stage }) {
  const { user } = useAuth();
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ['artifact', projectId, kind], queryFn: () => get<any>(`/projects/${projectId}/${kind}`), retry: false });
  const [hours, setHours] = useState<Record<string, number>>({});
  const save = useMutation({
    mutationFn: () => api.put(`/projects/${projectId}/estimation`, { overrides: hours }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['artifact', projectId] }),
  });
  if (q.isLoading) return <p className="muted">Đang tải…</p>;
  const d = q.data;
  if (q.error || !d) return <p className="muted">Chưa có kết quả. Chạy bước này ở phía trên.</p>;
  if (kind === 'analysis') return (<>
    <h3>Yêu cầu</h3><ul>{d.requirements.map((r: any) => <li key={r.id}><b>{r.title}</b> ({r.priority}) – {r.description}</li>)}</ul>
    <h3>Yêu cầu còn thiếu / cần làm rõ</h3><ul>{d.missing.map((m: any, i: number) => <li key={i}>{m.question}</li>)}</ul>
    <h3>Kiểm tra chéo</h3><p>{d.crossCheck.verdict} – {d.crossCheck.notes}</p></>);
  if (kind === 'architecture') return (<><p>{d.summary}</p>
    <table><thead><tr><th>Thành phần</th><th>Công nghệ</th><th>Vai trò</th></tr></thead>
      <tbody>{d.components.map((c: any, i: number) => <tr key={i}><td>{c.name}</td><td>{c.tech}</td><td>{c.responsibility}</td></tr>)}</tbody></table></>);
  if (kind === 'tasks') return (<table><thead><tr><th>Module</th><th>Task</th><th>Vai trò</th></tr></thead>
    <tbody>{d.tasks.map((t: any) => <tr key={t.id}><td>{t.module}</td><td>{t.title}</td><td>{t.role}</td></tr>)}</tbody></table>);
  if (kind === 'risks') return (<table><thead><tr><th>Rủi ro</th><th>Xác suất</th><th>Tác động</th><th>Giảm thiểu</th></tr></thead>
    <tbody>{d.risks.map((r: any, i: number) => <tr key={i}><td>{r.title}</td><td>{r.likelihood}</td><td>{r.impact}</td><td>{r.mitigation}</td></tr>)}</tbody></table>);
  if (kind === 'estimation') {
    const editable = can(user?.role, 'estimate:edit');
    return (<><p>AI chỉ đề xuất; con người điều chỉnh số giờ.</p>
      <table><thead><tr><th>Task</th><th>Đề xuất AI (giờ)</th><th>Số giờ chốt</th></tr></thead>
        <tbody>{d.items.map((i: any) => <tr key={i.taskId}><td>{i.title}</td><td>{i.aiHours}</td>
          <td>{editable ? <input type="number" min={0} defaultValue={i.finalHours} onChange={(e: ChangeEvent<HTMLInputElement>) => setHours({ ...hours, [i.taskId]: Number(e.target.value) })} /> : i.finalHours}</td></tr>)}</tbody></table>
      <p><b>Tổng: {d.totalHours} giờ</b></p>
      {editable && <button disabled={!Object.keys(hours).length || save.isPending} onClick={() => save.mutate()}>Lưu số giờ</button>}</>);
  }
  if (kind === 'pricing') return (<><p>Giá do công thức trong backend tính từ bảng giá, không do AI quyết định.</p>
    <table><tbody>{d.lines.map((l: { label: string; total: Money }, i: number) => <tr key={i}><td>{l.label}</td><td>{fmtMoney(l.total)}</td></tr>)}
      <tr><th>Tổng chi phí</th><th>{fmtMoney(d.total)}</th></tr></tbody></table></>);
  return (<><p>Phiên bản {d.version} · {d.status}</p><a href={`/api/projects/${projectId}/proposal/download`}>Tải proposal</a></>);
}

function Documents({ projectId, canWrite }: { projectId: string; canWrite: boolean }) {
  const qc = useQueryClient();
  const docs = useQuery({ queryKey: ['docs', projectId], queryFn: () => get<{ id: string; fileName: string; status: string }[]>(`/projects/${projectId}/documents`) });
  const up = useMutation({
    mutationFn: (file: File) => { const fd = new FormData(); fd.append('file', file); return api.post(`/projects/${projectId}/documents`, fd); },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['docs', projectId] }),
  });
  return (<>
    {canWrite && <input type="file" accept=".pdf,.docx,.txt,.md" onChange={(e) => e.target.files?.[0] && up.mutate(e.target.files[0])} />}
    {up.error && <p className="error">{errMsg(up.error)}</p>}
    <ul>{docs.data?.map((d) => <li key={d.id}>{d.fileName} – {d.status}</li>)}</ul></>);
}

export default function ProjectDetail() {
  const { id = '' } = useParams();
  const { user } = useAuth();
  const qc = useQueryClient();
  const [tab, setTab] = useState<(typeof TABS)[number]>('documents');
  const [runs, setRuns] = useState<Record<string, RunEvent>>({});
  const [error, setError] = useState('');
  const project = useQuery({ queryKey: ['project', id], queryFn: () => get<Project>(`/projects/${id}`) });
  const onRun = useCallback((e: RunEvent) => {
    if (e.projectId !== id) return;
    setRuns((r) => ({ ...r, [e.stage]: e }));
    if (e.status === 'SUCCEEDED' || e.status === 'FAILED') {
      qc.invalidateQueries({ queryKey: ['artifact', id] });
      qc.invalidateQueries({ queryKey: ['project', id] });
    }
  }, [id, qc]);
  useSocketEvent<RunEvent>('run:update', onRun);
  const run = useMutation({ mutationFn: (stage: Stage) => api.post(`/projects/${id}/runs`, { stage }), onError: (e) => setError(errMsg(e)) });
  const submit = useMutation({
    mutationFn: () => api.post(`/projects/${id}/submit-approval`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['project', id] }), onError: (e) => setError(errMsg(e)),
  });
  if (!project.data) return <p className="muted">Đang tải…</p>;
  const p = project.data;
  return (
    <>
      <h2>{p.name} <Badge status={p.status} /></h2>
      <p className="muted">{p.customer.name}</p>
      {error && <p className="error">{error}</p>}
      {can(user?.role, 'ai:run') && (
        <div className="stages">{STAGES.map(([s, label]) => {
          const r = runs[s]; const busy = r && (r.status === 'QUEUED' || r.status === 'RUNNING');
          return (<div key={s}><button disabled={busy || run.isPending} onClick={() => { setError(''); run.mutate(s); }}>{label}</button>
            {r && <small className={r.status === 'FAILED' ? 'error' : 'muted'}>{r.status} {r.progress}%{r.message ? ` – ${r.message}` : ''}</small>}</div>);
        })}</div>
      )}
      <div className="tabs">{TABS.map((t) => <button key={t} className={t === tab ? 'on' : ''} onClick={() => setTab(t)}>{t === 'documents' ? 'Tài liệu' : STAGES.find((s) => s[0] === t)![1]}</button>)}</div>
      {tab === 'documents' ? <Documents projectId={id} canWrite={can(user?.role, 'project:write')} /> : <Artifact projectId={id} kind={tab} />}
      {can(user?.role, 'project:write') && p.status === 'PROPOSAL' && <p><button onClick={() => submit.mutate()}>Gửi duyệt</button></p>}
    </>
  );
}
