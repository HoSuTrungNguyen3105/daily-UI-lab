import { FormEvent, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, errMsg, fmtDate, get } from '../lib/api';
import { useAuth } from '../lib/auth';
import { can } from '../lib/rbac';
import type { Customer, Lead } from '../lib/types';

export default function Leads() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const writable = can(user?.role, 'lead:write');
  const customers = useQuery({ queryKey: ['customers'], queryFn: () => get<Customer[]>('/customers') });
  const leads = useQuery({ queryKey: ['leads'], queryFn: () => get<Lead[]>('/leads') });
  const [cust, setCust] = useState({ name: '', industry: '', contactEmail: '' });
  const [lead, setLead] = useState({ customerId: '', title: '', source: '' });
  const [error, setError] = useState('');
  const addCustomer = useMutation({
    mutationFn: () => api.post('/customers', cust),
    onSuccess: () => { setCust({ name: '', industry: '', contactEmail: '' }); qc.invalidateQueries({ queryKey: ['customers'] }); },
    onError: (e) => setError(errMsg(e)),
  });
  const addLead = useMutation({
    mutationFn: () => api.post('/leads', lead),
    onSuccess: () => { setLead({ customerId: '', title: '', source: '' }); qc.invalidateQueries({ queryKey: ['leads'] }); },
    onError: (e) => setError(errMsg(e)),
  });
  const on = (fn: () => void) => (e: FormEvent) => { e.preventDefault(); setError(''); fn(); };
  return (
    <>
      <h2>Khách hàng & Lead</h2>
      {error && <p className="error">{error}</p>}
      {writable && (
        <div className="row">
          <form onSubmit={on(() => addCustomer.mutate())}><h3>Thêm khách hàng</h3>
            <input required placeholder="Tên công ty" value={cust.name} onChange={(e) => setCust({ ...cust, name: e.target.value })} />
            <input placeholder="Ngành" value={cust.industry} onChange={(e) => setCust({ ...cust, industry: e.target.value })} />
            <input type="email" placeholder="Email liên hệ" value={cust.contactEmail} onChange={(e) => setCust({ ...cust, contactEmail: e.target.value })} />
            <button>Thêm khách hàng</button></form>
          <form onSubmit={on(() => addLead.mutate())}><h3>Thêm lead</h3>
            <select required value={lead.customerId} onChange={(e) => setLead({ ...lead, customerId: e.target.value })}>
              <option value="">Chọn khách hàng</option>{customers.data?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
            <input required placeholder="Tên cơ hội" value={lead.title} onChange={(e) => setLead({ ...lead, title: e.target.value })} />
            <input placeholder="Nguồn" value={lead.source} onChange={(e) => setLead({ ...lead, source: e.target.value })} />
            <button>Thêm lead</button></form>
        </div>
      )}
      <table><thead><tr><th>Lead</th><th>Khách hàng</th><th>Nguồn</th><th>Trạng thái</th><th>Tạo lúc</th></tr></thead>
        <tbody>{leads.data?.map((l) => <tr key={l.id}><td>{l.title}</td><td>{l.customer.name}</td><td>{l.source}</td><td>{l.status}</td><td>{fmtDate(l.createdAt)}</td></tr>)}
          {leads.data?.length === 0 && <tr><td colSpan={5} className="muted">Chưa có lead. Thêm khách hàng rồi tạo lead đầu tiên.</td></tr>}</tbody></table>
    </>
  );
}
