import { useState } from 'react';
import { Link } from 'react-router-dom';
import { EmptyState } from '../../components/lab/ui';
import { generateFromIdea, ideaRecord, planIdea } from '../../lib/lab/generator';
import { addGenerated, addIdea, addJob, allComponents, updateJob, useLabState, uid } from '../../lib/lab/store';

const JOB_LABEL: Record<string, string> = { queued: 'Đang chờ', running: 'Đang tạo', validating: 'Đang kiểm tra', succeeded: 'Thành công', failed: 'Thất bại' };

export default function History() {
  const s = useLabState();
  const [msg, setMsg] = useState('');

  const retry = (jobId: string, prompt: string) => {
    const job = s.jobs.find((j) => j.id === jobId);
    if (!job) return;
    const existing = [...allComponents(s).map((c) => c.name), ...s.ideas.map((i) => i.title)];
    const idea = planIdea(existing);
    const { component, validation } = generateFromIdea(idea, prompt, s.settings.model);
    addIdea(ideaRecord(idea, 'used'));
    addGenerated(component);
    const newId = uid('gen');
    addJob({ id: newId, generationType: job.generationType, prompt, status: validation.ok ? 'succeeded' : 'failed', model: s.settings.model, componentId: component.id, validationSummary: validation.summary, startedAt: new Date().toISOString(), completedAt: new Date().toISOString() });
    updateJob(jobId, { status: job.status });
    setMsg(`Đã tạo lại từ lượt ${jobId.slice(-5)}: “${component.name}” — ${validation.summary}.`);
  };

  return (
    <div className="page">
      <header className="page-head"><h1>Lịch sử tạo</h1><p className="muted">Mọi lượt tạo component (thủ công, hằng ngày, tự động hóa) kèm kết quả kiểm tra — và kho ý tưởng đã cân nhắc để tránh lặp lại.</p></header>
      {msg && <p className="notice notice--ok">{msg}</p>}
      <section>
        <h2>Lượt tạo ({s.jobs.length})</h2>
        {s.jobs.length === 0 ? <EmptyState title="Chưa có lượt tạo nào">Vào AI Generator để tạo lượt đầu tiên.</EmptyState> : (
          <div className="table-wrap"><table>
            <thead><tr><th>Thời gian</th><th>Loại</th><th>Yêu cầu / Ý tưởng</th><th>Model</th><th>Trạng thái</th><th>Kiểm tra</th><th></th></tr></thead>
            <tbody>
              {s.jobs.map((j) => (
                <tr key={j.id}>
                  <td>{new Date(j.startedAt).toLocaleString('vi-VN')}</td>
                  <td>{j.generationType === 'manual' ? 'Thủ công' : j.generationType === 'daily' ? 'Hằng ngày' : 'Tự động hóa'}</td>
                  <td>{j.ideaTitle ?? j.prompt}{j.componentId && <> · <Link to={`/daily-ui-lab/components/${j.componentId}`}>mở component</Link></>}</td>
                  <td>{j.model}</td>
                  <td><span className={`badge job-${j.status}`}>{JOB_LABEL[j.status]}</span>{j.errorMessage && <div className="error">{j.errorMessage}</div>}</td>
                  <td className="muted">{j.validationSummary ?? '—'}</td>
                  <td>{j.status === 'failed' && <button className="btn btn--small" onClick={() => retry(j.id, j.prompt)}>Tạo lại</button>}</td>
                </tr>
              ))}
            </tbody>
          </table></div>
        )}
      </section>
      <section>
        <h2>Kho ý tưởng đã cân nhắc ({s.ideas.length})</h2>
        {s.ideas.length === 0 ? <EmptyState title="Chưa có ý tưởng nào được ghi lại" /> : (
          <div className="review-list">
            {s.ideas.map((i) => (
              <article key={i.id} className="review-item">
                <div className="review-item__info"><strong>{i.title}</strong><span className="muted">{i.concept}</span><span className="muted">Khác biệt: {i.uniquenessNotes}</span></div>
                <span className="chip">{i.category} · {i.status === 'used' ? 'Đã dùng' : i.status === 'rejected' ? 'Đã loại' : 'Đã cân nhắc'}</span>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
