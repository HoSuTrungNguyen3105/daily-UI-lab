import { useState } from 'react';
import { PROVIDER_META, fetchProviderModels, isProviderReady, type ProviderMeta } from '../../lib/lab/providers';
import { updateProvider, updateSettings, useLabState } from '../../lib/lab/store';
import type { ProviderId } from '../../lib/lab/types';

export default function Settings() {
  const s = useLabState();
  const st = s.settings;
  const [keyDraft, setKeyDraft] = useState<Partial<Record<ProviderId, string>>>({});
  const [modelLists, setModelLists] = useState<Partial<Record<ProviderId, string[]>>>({});
  const [modelBusy, setModelBusy] = useState<Partial<Record<ProviderId, boolean>>>({});
  const [modelErr, setModelErr] = useState<Partial<Record<ProviderId, string>>>({});
  const loadModels = async (meta: ProviderMeta) => {
    const cfgNow = st.aiProviders[meta.id];
    const eff = { ...cfgNow, apiKey: (keyDraft[meta.id] ?? '').trim() || cfgNow.apiKey };
    setModelBusy((v) => ({ ...v, [meta.id]: true }));
    setModelErr((v) => ({ ...v, [meta.id]: undefined }));
    try {
      const list = await fetchProviderModels(meta, eff, st.n8nBaseUrl);
      setModelLists((v) => ({ ...v, [meta.id]: list }));
    } catch (e) {
      setModelErr((v) => ({ ...v, [meta.id]: e instanceof Error ? e.message : 'Tải danh sách model thất bại.' }));
    } finally {
      setModelBusy((v) => ({ ...v, [meta.id]: false }));
    }
  };
  return (
    <div className="page">
      <header className="page-head"><h1>Cài đặt</h1><p className="muted">Cài đặt được lưu trên trình duyệt này và dùng chung cho Generator, hàng chờ duyệt và Tự động hóa.</p></header>

      <section className="panel">
        <h2>Khóa API — nhà cung cấp AI cho AI Generator</h2>
        <p className="muted">Nhập key của từng nhà cung cấp bạn có. Key <strong>chỉ lưu trong trình duyệt này</strong> (localStorage) và chỉ được gửi thẳng tới nhà cung cấp khi bạn bấm Tạo ở AI Generator — không qua máy chủ trung gian, không lên GitHub/n8n. Đừng dán key vào chat hay commit lên repo. Giống cách MindFlow lưu key: <strong>key đã lưu sẽ không bao giờ hiển thị lại</strong> — giao diện chỉ còn trạng thái đã lưu và thời gian cập nhật; muốn đổi thì nhập key mới rồi bấm Lưu key để ghi đè, hoặc bấm Xoá key.</p>
        {PROVIDER_META.map((meta) => {
          const cfg = st.aiProviders[meta.id];
          const ready = isProviderReady(cfg, meta);
          return (
            <div key={meta.id} className="provider-card">
              <div className="provider-card__head">
                <strong>{meta.name}</strong>
                <span className={`badge ${ready ? 'job-succeeded' : 'job-failed'}`}>{ready ? 'Sẵn sàng' : cfg.enabled ? 'Thiếu key/model' : 'Chưa bật'}</span>
                <label className="switch-row">
                  <input type="checkbox" checked={cfg.enabled} onChange={(e) => updateProvider(meta.id, { enabled: e.target.checked })} /> Bật
                </label>
              </div>
              <label className="field">API key{meta.keyRequired ? '' : ' (không bắt buộc)'}
                <span className="key-row">
                  <input type="password" autoComplete="off" placeholder={cfg.apiKey ? '•••••••••• — đã lưu, nhập key mới để thay' : meta.keyPlaceholder} value={keyDraft[meta.id] ?? ''}
                    onChange={(e) => setKeyDraft((v) => ({ ...v, [meta.id]: e.target.value }))} />
                  <button type="button" className="btn btn--small" disabled={!(keyDraft[meta.id] ?? '').trim()}
                    onClick={() => { updateProvider(meta.id, { apiKey: (keyDraft[meta.id] ?? '').trim() }); setKeyDraft((v) => ({ ...v, [meta.id]: '' })); }}>Lưu key</button>
                  {cfg.apiKey && <button type="button" className="btn btn--small btn--ghost" onClick={() => updateProvider(meta.id, { apiKey: '' })}>Xoá key</button>}
                </span>
              </label>
              <p className="muted">{cfg.apiKey
                ? <>Đã lưu key{cfg.keyUpdatedAt ? <> · cập nhật gần nhất: {new Date(cfg.keyUpdatedAt).toLocaleString('vi-VN')}</> : ''} — giá trị key không hiển thị lại.</>
                : 'Chưa lưu key cho nhà cung cấp này.'}</p>
              <label className="field">Base URL
                <input type="url" value={cfg.baseUrl} onChange={(e) => updateProvider(meta.id, { baseUrl: e.target.value.trim() })} />
              </label>
              <label className="field">Model — chọn từ danh sách API của nhà cung cấp (không nhập tay)
                <span className="key-row">
                  <select value={cfg.model} onChange={(e) => updateProvider(meta.id, { model: e.target.value })}>
                    {cfg.model && !(modelLists[meta.id] ?? []).includes(cfg.model) && <option value={cfg.model}>{cfg.model} (đang dùng)</option>}
                    {(modelLists[meta.id] ?? []).map((m) => <option key={m} value={m}>{m}</option>)}
                    {!cfg.model && !(modelLists[meta.id]?.length) && <option value="">— bấm Tải danh sách model —</option>}
                  </select>
                  <button type="button" className="btn btn--small" disabled={!!modelBusy[meta.id]} onClick={() => loadModels(meta)}>{modelBusy[meta.id] ? 'Đang tải…' : 'Tải danh sách model'}</button>
                </span>
              </label>
              {modelErr[meta.id] && <p className="muted">{modelErr[meta.id]}</p>}
              {modelLists[meta.id]?.length ? <p className="muted">Đã tải {modelLists[meta.id]!.length} model từ API của {meta.name}.</p> : null}
              <p className="muted">{meta.hint}</p>
            </div>
          );
        })}
        <label className="field">Nhà cung cấp mặc định ở AI Generator
          <select value={st.activeProvider} onChange={(e) => updateSettings({ activeProvider: e.target.value as typeof st.activeProvider })}>
            <option value="local">Bộ tạo cục bộ (không cần key)</option>
            {PROVIDER_META.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
        </label>
      </section>

      <section className="panel">
        <h2>Tích hợp n8n — Google Doc & GitHub</h2>
        <label className="field">Địa chỉ n8n (Tailscale Funnel)
          <input type="url" value={st.n8nBaseUrl} onChange={(e) => updateSettings({ n8nBaseUrl: e.target.value.trim() })} />
        </label>
        <label className="field">Google Doc ID đích (để trống = n8n tự tạo Doc mới cho mỗi component)
          <input value={st.googleDocId} onChange={(e) => updateSettings({ googleDocId: e.target.value.trim() })} placeholder="1AbC… (ID trong link Google Doc)" />
        </label>
        <label className="field">Repo GitHub đích
          <input value={st.githubRepo} onChange={(e) => updateSettings({ githubRepo: e.target.value.trim() })} />
        </label>
        <label className="field">Nhánh đích
          <input value={st.githubBranch} onChange={(e) => updateSettings({ githubBranch: e.target.value.trim() })} />
        </label>
        <label className="switch-row">
          <input type="checkbox" checked={st.autoPushOnApprove} onChange={(e) => updateSettings({ autoPushOnApprove: e.target.checked })} />
          Khi duyệt component: tự đẩy lên GitHub (nhánh trên) qua n8n và kích hoạt deploy tự động
        </label>
        <p className="muted">Thông tin đăng nhập Google và token GitHub chỉ nằm trong Credentials của n8n — trình duyệt không giữ bất kỳ khóa nào. Các bước nối credential nằm ở <code>docs/INTEGRATIONS.md</code>.</p>
      </section>

      <section className="panel">
        <h2>Tạo component</h2>
        <label className="field">Nhãn model / bộ tạo
          <input value={st.model} onChange={(e) => updateSettings({ model: e.target.value })} />
        </label>
        <label className="switch-row">
          <input type="checkbox" checked={st.autoPublish} onChange={(e) => updateSettings({ autoPublish: e.target.checked })} />
          Tự xuất bản khi đạt kiểm tra (bỏ qua bước duyệt)
        </label>
        <label className="switch-row">
          <input type="checkbox" checked={st.dailyEnabled} onChange={(e) => updateSettings({ dailyEnabled: e.target.checked })} />
          Bật tạo tự động hằng ngày lúc {st.schedule}
        </label>
        <label className="field">Giờ chạy
          <input type="time" value={st.schedule} onChange={(e) => updateSettings({ schedule: e.target.value })} />
        </label>
      </section>

      <section className="panel">
        <h2>Dữ liệu cục bộ</h2>
        <p className="muted">Hiện có {s.generated.length} component đã tạo, {s.favorites.length} yêu thích, {s.jobs.length} lượt tạo trong lịch sử (lưu ở localStorage khóa <code>dailyui.lab.v1</code>). App không có backend: dữ liệu chỉ nằm ở trình duyệt này; khâu chia sẻ/duyệt/xuất bản đi qua n8n (Google Doc → duyệt → GitHub main).</p>
      </section>
    </div>
  );
}
