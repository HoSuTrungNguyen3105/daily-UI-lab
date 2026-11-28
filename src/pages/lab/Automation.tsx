import { useEffect, useState } from 'react';
import { EmptyState } from '../../components/lab/ui';
import { fetchAutomationStatus, triggerRemoteGeneration, type AutomationStatus } from '../../lib/lab/api';
import { retryOutbox } from '../../lib/lab/flows';
import { generateFromIdea, ideaRecord, planIdea } from '../../lib/lab/generator';
import { checkN8n, webhookUrl, WEBHOOK_APPROVE, WEBHOOK_SAVE_DOC } from '../../lib/lab/integrations';
import { addAutomationLog, addGenerated, addIdea, addJob, allComponents, updateSettings, useLabState, uid } from '../../lib/lab/store';

export default function Automation() {
  const s = useLabState();
  const [status, setStatus] = useState<AutomationStatus | null>(null);
  const [checking, setChecking] = useState(false);
  const [msg, setMsg] = useState('');

  const generated = allComponents(s).filter((c) => c.source === 'generated');
  const succeeded = s.jobs.filter((j) => j.status === 'succeeded').length;
  const failed = s.jobs.filter((j) => j.status === 'failed').length;
  const lastLog = s.automationLogs[0];

  const check = async () => {
    setChecking(true);
    const st = await fetchAutomationStatus(s.settings.apiBaseUrl);
    setStatus(st); setChecking(false);
    addAutomationLog({ id: uid('log'), status: st.connected ? 'success' : 'info', message: `Kiểm tra kết nối: ${st.detail}`, startedAt: new Date().toISOString() });
  };
  useEffect(() => { void check(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [s.settings.apiBaseUrl]);

  const trigger = async () => {
    if (s.settings.apiBaseUrl) {
      const r = await triggerRemoteGeneration(s.settings.apiBaseUrl);
      addAutomationLog({ id: uid('log'), status: r.ok ? 'success' : 'failed', message: `Kích hoạt từ xa: ${r.detail}`, startedAt: new Date().toISOString() });
      setMsg(r.detail);
      return;
    }
    // No backend configured: run the daily pipeline locally, labelled honestly.
    const jobId = uid('gen');
    addJob({ id: jobId, generationType: 'automation', prompt: 'Tạo hằng ngày (kích hoạt thủ công, chạy cục bộ)', status: 'running', model: s.settings.model, startedAt: new Date().toISOString() });
    const existing = [...allComponents(s).map((c) => c.name), ...s.ideas.map((i) => i.title)];
    const idea = planIdea(existing);
    const { component, validation } = generateFromIdea(idea, 'daily', s.settings.model);
    addIdea(ideaRecord(idea, 'used'));
    const final = s.settings.autoPublish && validation.ok ? { ...component, status: 'published' as const, publishedAt: new Date().toISOString() } : component;
    addGenerated(final);
    addAutomationLog({ id: uid('log'), generationId: jobId, status: validation.ok ? 'success' : 'failed', message: `Chạy cục bộ: tạo “${component.name}” — ${validation.summary}`, startedAt: new Date().toISOString(), completedAt: new Date().toISOString() });
    setMsg(validation.ok ? `Đã tạo “${component.name}” bằng pipeline cục bộ (chưa qua n8n vì backend chưa kết nối).` : `Lượt tạo thất bại: ${validation.summary}`);
  };

  return (
    <div className="page">
      <header className="page-head">
        <h1>Trung tâm tự động hóa</h1>
        <p className="muted">Quản lý workflow n8n tạo component mỗi ngày: Schedule → Lên ý tưởng → Chống trùng → Tạo mã → Kiểm tra → Lưu → Thông báo. Trang này chỉ hiển thị số liệu thật lấy từ backend hoặc từ các lượt chạy cục bộ đã ghi log.</p>
      </header>

      <section className="panel">
        <h2>Kết nối n8n / backend</h2>
        {checking && !status ? <p className="muted">Đang kiểm tra…</p> : status && (
          <>
            <p><span className={`badge ${status.connected ? 'job-succeeded' : 'job-failed'}`}>{status.connected ? 'Đã kết nối' : 'Chưa kết nối'}</span></p>
            <p className="muted">{status.detail}</p>
            {status.connected && (
              <dl className="auto-dl">
                <dt>Trạng thái workflow</dt><dd>{status.workflowStatus ?? '—'}</dd>
                <dt>Lượt chạy gần nhất</dt><dd>{status.lastExecution ?? '—'}</dd>
                <dt>Lượt chạy kế tiếp</dt><dd>{status.nextExecution ?? '—'}</dd>
              </dl>
            )}
            <button className="btn btn--ghost" onClick={check} disabled={checking}>{checking ? 'Đang kiểm tra…' : 'Kiểm tra lại'}</button>
          </>
        )}
      </section>

      <section className="panel">
        <h2>n8n của bạn — Google Doc & GitHub</h2>
        <p>Địa chỉ n8n: <a href={s.settings.n8nBaseUrl} target="_blank" rel="noreferrer">{s.settings.n8nBaseUrl}</a></p>
        <p className="muted">Hai webhook mà app gọi (import từ thư mục <code>n8n/</code> trong repo rồi Active lên):</p>
        <ul className="muted">
          <li>Lưu Google Doc khi AI tạo xong: <code>{webhookUrl(s.settings, WEBHOOK_SAVE_DOC)}</code></li>
          <li>Đẩy GitHub main + deploy khi bạn duyệt: <code>{webhookUrl(s.settings, WEBHOOK_APPROVE)}</code></li>
          <li>Tự tạo ngẫu hứng mỗi đêm <strong>00:00</strong>: workflow <code>nightly-idea-generator</code> (không qua webhook — Schedule Trigger trong n8n, sinh 1–2 component, lưu Google Doc và gửi báo cáo về Gmail của bạn).</li>
        </ul>
        <p className="muted">Google Doc đích: {s.settings.googleDocId ? <code>{s.settings.googleDocId}</code> : 'chưa nhập ID — vào Cài đặt để nhập, hoặc để trống thì workflow n8n sẽ tự tạo Doc mới cho mỗi component.'}<br />
        GitHub đích: <code>{s.settings.githubRepo}@{s.settings.githubBranch}</code> · Tự đẩy khi duyệt: {s.settings.autoPushOnApprove ? 'bật' : 'tắt'}</p>
        <div className="gen-form__actions">
          <button className="btn btn--ghost" onClick={async () => { const r = await checkN8n(s.settings); setMsg(r.detail); addAutomationLog({ id: uid('log'), status: r.ok ? 'success' : 'failed', message: `Kiểm tra n8n: ${r.detail}`, startedAt: new Date().toISOString() }); }}>Kiểm tra kết nối n8n</button>
          <a className="btn btn--ghost" href={s.settings.n8nBaseUrl} target="_blank" rel="noreferrer">Mở n8n</a>
        </div>
      </section>

      <section>
        <h2>Hàng đợi gửi qua n8n ({s.outbox.length})</h2>
        {s.outbox.length === 0 ? <EmptyState title="Chưa có mục nào trong hàng đợi">Khi AI tạo component hoặc bạn duyệt xuất bản, các lượt gửi Google Doc / GitHub sẽ hiện ở đây.</EmptyState> : (
          <div className="table-wrap"><table>
            <thead><tr><th>Thời gian</th><th>Loại</th><th>Component</th><th>Trạng thái</th><th>Chi tiết</th><th></th></tr></thead>
            <tbody>{s.outbox.map((o) => (
              <tr key={o.id}>
                <td>{new Date(o.updatedAt).toLocaleString('vi-VN')}</td>
                <td>{o.kind === 'google-doc' ? 'Google Doc' : 'GitHub + deploy'}</td>
                <td>{o.componentName}</td>
                <td><span className={`badge ${o.status === 'sent' ? 'job-succeeded' : o.status === 'failed' ? 'job-failed' : 'job-running'}`}>{o.status === 'sent' ? 'Đã gửi' : o.status === 'failed' ? 'Thất bại' : 'Đang chờ'}</span></td>
                <td className="muted">{o.detail}</td>
                <td>{o.status !== 'sent' && <button className="btn btn--small" onClick={async () => { const r = await retryOutbox(s, o.id); if (r) setMsg(r.detail); }}>Gửi lại</button>}</td>
              </tr>
            ))}</tbody>
          </table></div>
        )}
      </section>

      <section className="panel">
        <h2>Cấu hình tạo hằng ngày</h2>
        <label className="switch-row">
          <input type="checkbox" checked={s.settings.dailyEnabled} onChange={(e) => updateSettings({ dailyEnabled: e.target.checked })} />
          Bật tạo component tự động mỗi ngày {s.settings.apiBaseUrl ? '(áp dụng trên workflow n8n khi backend đồng bộ cài đặt)' : '(lưu cài đặt tại đây; có hiệu lực khi workflow n8n được kết nối)'}
        </label>
        <label className="field">Giờ chạy hằng ngày
          <input type="time" value={s.settings.schedule} onChange={(e) => updateSettings({ schedule: e.target.value })} />
        </label>
        <label className="switch-row">
          <input type="checkbox" checked={s.settings.autoPublish} onChange={(e) => updateSettings({ autoPublish: e.target.checked })} />
          Tự xuất bản khi đạt mọi kiểm tra (mặc định tắt — luôn qua bước duyệt thủ công)
        </label>
        <div className="gen-form__actions">
          <button className="btn" onClick={trigger}>Kích hoạt tạo ngay</button>
        </div>
        {msg && <p className="notice notice--ok">{msg}</p>}
      </section>

      <section className="stats-row">
        <div className="stat"><strong>{generated.length}</strong><span>Tổng component từ pipeline</span></div>
        <div className="stat"><strong>{succeeded}</strong><span>Lượt tạo thành công</span></div>
        <div className="stat"><strong>{failed}</strong><span>Lượt tạo thất bại</span></div>
        <div className="stat"><strong>{lastLog ? new Date(lastLog.startedAt).toLocaleString('vi-VN') : '—'}</strong><span>Hoạt động gần nhất</span></div>
      </section>

      <section>
        <h2>Nhật ký tự động hóa</h2>
        {s.automationLogs.length === 0 ? <EmptyState title="Chưa có log nào" /> : (
          <div className="table-wrap"><table>
            <thead><tr><th>Thời gian</th><th>Trạng thái</th><th>Nội dung</th></tr></thead>
            <tbody>{s.automationLogs.map((l) => (
              <tr key={l.id}><td>{new Date(l.startedAt).toLocaleString('vi-VN')}</td>
                <td><span className={`badge ${l.status === 'success' ? 'job-succeeded' : l.status === 'failed' ? 'job-failed' : ''}`}>{l.status}</span></td>
                <td>{l.message}{l.executionId && <span className="muted"> · execution {l.executionId}</span>}</td></tr>
            ))}</tbody>
          </table></div>
        )}
      </section>
    </div>
  );
}
