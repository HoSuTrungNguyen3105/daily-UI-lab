import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CodeBlock } from '../../components/lab/ui';
import { flowPushToGithub, flowSaveToDoc } from '../../lib/lab/flows';
import { generateFromPrompt, ideaRecord } from '../../lib/lab/generator';
import { PROVIDER_META, generateWithProvider, isProviderReady, providerMeta } from '../../lib/lab/providers';
import { validateComponentCode, type ValidationResult } from '../../lib/lab/validation';
import { addGenerated, addIdea, addJob, allComponents, updateJob, useLabState, uid } from '../../lib/lab/store';
import type { ProviderId, UiComponent } from '../../lib/lab/types';

const slugify = (t: string) => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'ai-component';
const ACCENTS = ['#6d5cff', '#0ea5e9', '#22c55e', '#f59e0b', '#ec4899', '#14b8a6'];

export default function Generator() {
  const s = useLabState();
  const [prompt, setPrompt] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ c: UiComponent; v: ValidationResult } | null>(null);
  const [note, setNote] = useState('');
  const [provider, setProvider] = useState<'local' | ProviderId>(s.settings.activeProvider);

  const finishSuccess = async (component: UiComponent, validation: ValidationResult, jobId: string, ideaTitle: string) => {
    const final = s.settings.autoPublish && validation.ok
      ? { ...component, status: 'published' as const, publishedAt: new Date().toISOString() }
      : component;
    addGenerated(final);
    updateJob(jobId, {
      status: validation.ok ? 'succeeded' : 'failed', componentId: final.id,
      ideaTitle, validationSummary: validation.summary,
      errorMessage: validation.ok ? undefined : validation.summary, completedAt: new Date().toISOString(),
    });
    setResult({ c: final, v: validation });
    setBusy(false);
    if (!validation.ok) { setNote('Bản tạo chưa đạt kiểm tra nên đã đánh dấu Thất bại, không xuất bản.'); return; }
    // Luồng của chủ repo: tạo xong → lưu Google Doc qua n8n; nếu tự xuất bản + bật tự đẩy → GitHub main + deploy.
    const doc = await flowSaveToDoc(s, final);
    let extra = doc.ok ? ' Đã gửi lưu vào Google Doc qua n8n.' : ` Chưa gửi được Google Doc (${doc.detail}) — đã xếp vào hàng đợi ở trang Tự động hóa để gửi lại.`;
    if (final.status === 'published' && s.settings.autoPushOnApprove) {
      const push = await flowPushToGithub(s, final);
      extra += push.ok ? ' Đã gửi yêu cầu đẩy lên GitHub main qua n8n (Actions sẽ chạy deploy).' : ` Chưa đẩy được GitHub (${push.detail}) — xem hàng đợi ở trang Tự động hóa.`;
    }
    setNote((final.status === 'published' ? 'Đã tạo, kiểm tra đạt và tự xuất bản (chế độ tự động đang bật).' : 'Đã tạo và kiểm tra đạt — component đang ở trạng thái Chờ duyệt.') + extra);
  };

  const runRemote = async (text: string, pid: ProviderId) => {
    const meta = providerMeta(pid);
    const cfg = s.settings.aiProviders[pid];
    const jobId = uid('gen');
    addJob({ id: jobId, generationType: 'manual', prompt: text || '(tạo tự do)', status: 'running', model: `${pid}:${cfg.model}`, startedAt: new Date().toISOString() });
    try {
      const draft = await generateWithProvider(s.settings, pid, text || 'một component giao diện sáng tạo, hiện đại, có hiệu ứng chuyển động');
      const hay = `${draft.name} ${draft.animationType} ${draft.category}`.toLowerCase();
      const previewKey = hay.includes('ring') || hay.includes('progress') ? 'gen-progress-ring' : hay.includes('card') ? 'gen-tilt-card' : 'gen-glow-button';
      const component: UiComponent = {
        id: uid('cmp'), name: draft.name, slug: `${slugify(draft.name)}-${Date.now().toString(36)}`,
        description: draft.description, category: draft.category, tags: draft.tags, animationType: draft.animationType,
        framework: 'React', jsxCode: draft.jsxCode, cssCode: draft.cssCode, usageExample: draft.usageExample,
        dependencies: [], generatedBy: `${meta.name} · ${cfg.model}`, status: 'pending_review', source: 'generated',
        previewKey, previewConfig: { accent: ACCENTS[draft.name.length % ACCENTS.length], label: draft.name, value: draft.description },
        favoritesCount: 0, createdAt: new Date().toISOString(),
      };
      const validation = validateComponentCode(draft.jsxCode, draft.cssCode);
      await finishSuccess(validation.ok ? component : { ...component, status: 'failed' }, validation, jobId, draft.name);
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Lỗi không rõ khi gọi nhà cung cấp.';
      updateJob(jobId, { status: 'failed', errorMessage: msg, completedAt: new Date().toISOString() });
      setBusy(false);
      setNote(`${msg} Bạn có thể kiểm tra key trong Cài đặt hoặc chuyển sang bộ tạo cục bộ.`);
    }
  };

  const run = (text: string) => {
    if (busy) return;
    setBusy(true); setNote(''); setResult(null);
    if (provider !== 'local') { void runRemote(text, provider); return; }
    const jobId = uid('gen');
    addJob({ id: jobId, generationType: 'manual', prompt: text || '(tạo tự do — AI tự chọn ý tưởng)', status: 'running', model: s.settings.model, startedAt: new Date().toISOString() });
    // Local pipeline runs the same stages as the backend flow: plan → dedupe → generate → validate.
    setTimeout(async () => {
      const existing = [...allComponents(s).map((c) => c.name), ...s.ideas.map((i) => i.title)];
      const { component, validation, idea } = generateFromPrompt(text, existing, s.settings.model);
      addIdea(ideaRecord(idea, 'used'));
      await finishSuccess(component, validation, jobId, idea.title);
    }, 450);
  };

  return (
    <div className="page">
      <header className="page-head">
        <h1>AI Generator</h1>
        <p className="muted">Mô tả component bạn muốn, hoặc để trống để hệ thống tự chọn ý tưởng mới chưa từng có trong thư viện. Pipeline: Lên ý tưởng → Kiểm tra trùng → Tạo mã → Kiểm tra chất lượng → Lưu bản nháp chờ duyệt.</p>
        {provider === 'local' && <p className="notice">Đang dùng bộ tạo cục bộ trên trình duyệt (model: <strong>{s.settings.model}</strong>) — chọn nhà cung cấp AI bên dưới (đã nhập key ở Cài đặt) để tạo bằng AI thật.</p>}
        {provider !== 'local' && <p className="notice">Sẽ tạo bằng <strong>{providerMeta(provider).name} · {s.settings.aiProviders[provider].model || '(chưa đặt model)'}</strong> qua key của bạn trong Cài đặt.{!isProviderReady(s.settings.aiProviders[provider], providerMeta(provider)) && <> Nhà cung cấp này <strong>chưa sẵn sàng</strong> — vào <Link to="/daily-ui-lab/settings">Cài đặt</Link> bật lên và nhập key + model.</>}</p>}
      </header>

      <form className="gen-form" onSubmit={(e) => { e.preventDefault(); run(prompt); }}>
        <label className="field">Nguồn tạo (AI provider)
          <select value={provider} onChange={(e) => setProvider(e.target.value as 'local' | ProviderId)}>
            <option value="local">Bộ tạo cục bộ — không cần key</option>
            {PROVIDER_META.map((m) => {
              const ready = isProviderReady(s.settings.aiProviders[m.id], m);
              return <option key={m.id} value={m.id}>{m.name} — {ready ? `sẵn sàng (${s.settings.aiProviders[m.id].model})` : 'chưa cấu hình key'}</option>;
            })}
          </select>
        </label>
        <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} rows={3}
          placeholder="Ví dụ: Tạo thẻ dashboard kính mờ có hiệu ứng nghiêng 3D…" aria-label="Mô tả component" />
        <div className="gen-form__actions">
          <button className="btn" disabled={busy}>{busy ? 'Đang tạo…' : 'Tạo component'}</button>
          <button type="button" className="btn btn--ghost" disabled={busy} onClick={() => run('')}>Để AI tự chọn ý tưởng</button>
        </div>
      </form>
      {note && <p className="notice notice--ok">{note}</p>}

      {result && (
        <section className="gen-result">
          <h2>Kết quả: {result.c.name}</h2>
          <p className="muted">{result.c.description}</p>
          <div className="validation">
            <strong>Kiểm tra chất lượng: {result.v.summary}</strong>
            <ul>{result.v.checks.map((ch) => <li key={ch.name} className={ch.pass ? 'pass' : 'fail'}>{ch.pass ? '✓' : '✗'} {ch.name} — <span className="muted">{ch.detail}</span></li>)}</ul>
          </div>
          <div className="gen-result__actions">
            <Link className="btn" to={`/daily-ui-lab/components/${result.c.id}`}>Mở trang chi tiết</Link>
            <button className="btn btn--ghost" onClick={() => run(prompt)}>Tạo lại / biến thể khác</button>
            <Link className="btn btn--ghost" to="/daily-ui-lab/daily">Tới hàng chờ duyệt</Link>
          </div>
          <CodeBlock title="JSX" language="jsx" code={result.c.jsxCode} />
          <CodeBlock title="CSS" language="css" code={result.c.cssCode} />
          <details className="muted"><summary>Xem kiểm tra lại mã này</summary><p>{validateComponentCode(result.c.jsxCode, result.c.cssCode).summary}</p></details>
        </section>
      )}
    </div>
  );
}
