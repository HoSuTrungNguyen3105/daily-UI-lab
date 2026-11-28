import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CodeBlock, EmptyState } from '../../components/lab/ui';
import { ComponentPreview } from '../../lib/lab/previews';
import { validateComponentCode } from '../../lib/lab/validation';
import { allComponents, findComponent, useLabState } from '../../lib/lab/store';

const SANDBOX_DEFAULT = { html: '<button class="demo">Di chuột vào tôi</button>', css: '.demo { padding: 14px 28px; border: 0; border-radius: 999px; background: #6d5cff; color: #fff; font-weight: 600; cursor: pointer; transition: transform .2s; }\n.demo:hover { transform: scale(1.08) rotate(-2deg); }' };

export default function Playground() {
  const s = useLabState();
  const [params] = useSearchParams();
  const all = useMemo(() => allComponents(s), [s]);
  const [selectedId, setSelectedId] = useState(params.get('id') ?? all[0]?.id ?? '');
  const selected = findComponent(s, selectedId) ?? all[0];
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [resetKey, setResetKey] = useState(0);
  const [accent, setAccent] = useState('#6d5cff');
  const [mode, setMode] = useState<'library' | 'sandbox'>('library');
  const [sb, setSb] = useState(SANDBOX_DEFAULT);
  const sandboxDoc = `<!doctype html><html><head><style>body{margin:0;display:grid;place-items:center;min-height:100vh;background:#0d1120;font-family:system-ui}${sb.css}</style></head><body>${sb.html}</body></html>`;

  return (
    <div className="page">
      <header className="page-head">
        <h1>Playground</h1>
        <p className="muted">Thử component trực tiếp, đổi khung xem desktop/mobile, chỉnh màu accent — hoặc dán HTML/CSS của bạn vào hộp cát. Mã trong hộp cát chạy trong iframe <code>sandbox</code>, tách biệt hoàn toàn khỏi ứng dụng chính.</p>
      </header>
      <div className="tabs">
        <button className={mode === 'library' ? 'on' : ''} onClick={() => setMode('library')}>Component thư viện</button>
        <button className={mode === 'sandbox' ? 'on' : ''} onClick={() => setMode('sandbox')}>Hộp cát HTML/CSS</button>
      </div>

      {mode === 'library' ? (
        !selected ? <EmptyState title="Thư viện trống" /> : (
          <div className="pg-grid">
            <div className="pg-controls">
              <label>Component
                <select value={selected.id} onChange={(e) => setSelectedId(e.target.value)}>
                  {all.map((c) => <option key={c.id} value={c.id}>{c.name} · {c.category}</option>)}
                </select>
              </label>
              <label>Khung xem
                <select value={viewport} onChange={(e) => setViewport(e.target.value as 'desktop' | 'mobile')}>
                  <option value="desktop">Desktop</option><option value="mobile">Mobile</option>
                </select>
              </label>
              <label>Màu accent (cho component tạo tự động)
                <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} />
              </label>
              <button className="btn btn--ghost" onClick={() => setResetKey((k) => k + 1)}>↺ Đặt lại tương tác</button>
              <p className="muted">Kiểm tra mã: {validateComponentCode(selected.jsxCode, selected.cssCode).summary}</p>
            </div>
            <div>
              <div className={`stage__frame stage__frame--${viewport}`} key={resetKey}>
                <ComponentPreview component={{ ...selected, previewConfig: { ...selected.previewConfig, accent } }} large />
              </div>
              <CodeBlock title="JSX" language="jsx" code={selected.jsxCode} />
            </div>
          </div>
        )
      ) : (
        <div className="pg-grid">
          <div className="pg-controls">
            <label>HTML<textarea rows={6} value={sb.html} onChange={(e) => setSb({ ...sb, html: e.target.value })} /></label>
            <label>CSS<textarea rows={8} value={sb.css} onChange={(e) => setSb({ ...sb, css: e.target.value })} /></label>
          </div>
          <div>
            <div className={`stage__frame stage__frame--${viewport}`}>
              <iframe title="Hộp cát xem trước" sandbox="" srcDoc={sandboxDoc} className="sandbox-frame" />
            </div>
            <div className="stage__tools">
              <button className={viewport === 'desktop' ? 'on' : ''} onClick={() => setViewport('desktop')}>Desktop</button>
              <button className={viewport === 'mobile' ? 'on' : ''} onClick={() => setViewport('mobile')}>Mobile</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
