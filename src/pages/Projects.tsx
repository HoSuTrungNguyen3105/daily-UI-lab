import { FormEvent, useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, errMsg, fmtDate, get } from '../lib/api';
import { useAuth } from '../lib/auth';
import { can } from '../lib/rbac';
import { Badge } from '../components/Badge';
import type { Customer, Project } from '../lib/types';

export default function Projects() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const projects = useQuery({ queryKey: ['projects'], queryFn: () => get<Project[]>('/projects') });
  const customers = useQuery({ queryKey: ['customers'], queryFn: () => get<Customer[]>('/customers') });
  const [f, setF] = useState({ name: '', customerId: '', brief: '' });
  const [error, setError] = useState('');
  const create = useMutation({
    mutationFn: () => api.post('/projects', f),
    onSuccess: () => { setF({ name: '', customerId: '', brief: '' }); qc.invalidateQueries({ queryKey: ['projects'] }); },
    onError: (e) => setError(errMsg(e)),
  });
  return (
    <>
      <h2>Dự án</h2>
      {error && <p className="error">{error}</p>}
      {can(user?.role, 'project:write') && (
        <form onSubmit={(e: FormEvent) => { e.preventDefault(); setError(''); create.mutate(); }}>
          <h3>Tạo dự án</h3>
          <input required placeholder="Tên dự án" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
          <select required value={f.customerId} onChange={(e) => setF({ ...f, customerId: e.target.value })}>
            <option value="">Chọn khách hàng</option>{customers.data?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
          <textarea placeholder="Mô tả yêu cầu ban đầu" value={f.brief} onChange={(e) => setF({ ...f, brief: e.target.value })} />
          <button>Tạo dự án</button>
        </form>
      )}
      <table><thead><tr><th>Dự án</th><th>Khách hàng</th><th>Trạng thái</th><th>Cập nhật</th></tr></thead>
        <tbody>{projects.data?.map((p) => <tr key={p.id}><td><Link to={`/projects/${p.id}`}>{p.name}</Link></td><td>{p.customer.name}</td>
          <td><Badge status={p.status} /></td><td>{fmtDate(p.updatedAt)}</td></tr>)}
          {projects.data?.length === 0 && <tr><td colSpan={4} className="muted">Chưa có dự án nào.</td></tr>}</tbody></table>
    </>
  );
}
