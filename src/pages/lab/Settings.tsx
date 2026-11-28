import { useState } from 'react';
import { PROVIDER_META, isProviderReady } from '../../lib/lab/providers';
import { updateProvider, updateSettings, useLabState } from '../../lib/lab/store';
import type { ProviderId } from '../../lib/lab/types';

export default function Settings() {
  const s = useLabState();
  const st = s.settings;
  const [showKey, setShowKey] = useState<Partial<Record<ProviderId, boolean>>>({});
  return (
    <div className="page">
      <header className="page-head"><h1>Cài đặt</h1><p className="muted">Cài đặt được lưu trên trình duyệt này và dùng chung cho Generator, hàng chờ duyệt và Tự động hóa.</p></header>

      <section className="panel">
        <h2>Khóa API — nhà cung cấp AI cho AI Generator</h2>
        <p className="muted">Nhập key của từng nhà cung cấp bạn có. Key <strong>chỉ lưu trong trình duyệt này</strong> (localStorage) và chỉ được gửi thẳng tới nhà cung cấp khi bạn bấm Tạo ở AI Generator — không qua backend, không lên GitHub/n8n. Đừng dán key vào chat hay commit lên repo.</p>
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
                  <input type={showKey[meta.id] ? 'text' : 'password'} autoComplete="off" placeholder={meta.keyPlaceholder} value={cfg.apiKey}
                    onChange={(e) => updateProvider(meta.id, { apiKey: e.target.value.trim() })} />
                  <button type="button" className="btn btn--small" onClick={() => setShowKey((v) => ({ ...v, [meta.id]: !v[meta.id] }))}>{showKey[meta.id] ? 'Ẩn' : 'Hiện'}</button>
                </span>
              </label>
              <label className="field">Base URL
                <input type="url" value={cfg.baseUrl} onChange={(e) => updateProvider(meta.id, { baseUrl: e.target.value.trim() })} />
              </label>
              <label className="field">Model
                <input value={cfg.model} placeholder={meta.id === 'sakana' ? 'Điền tên model Sakana của bạn' : ''} onChange={(e) => updateProvider(meta.id, { model: e.target.value.trim() })} />
              </label>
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
        <h2>Kết nối backend</h2>
        <label className="field">API base URL (để trống = chạy cục bộ, chưa kết nối)
          <input type="url" placeholder="https://api.example.com" value={st.apiBaseUrl} onChange={(e) => updateSettings({ apiBaseUrl: e.target.value.trim() })} />
        </label>
        <p className="muted">Khi có địa chỉ, ứng dụng gọi các endpoint <code>/api/v1/daily-ui/*</code> theo tài liệu <code>docs/BACKEND_API.md</code>. Khóa API và thông tin đăng nhập n8n chỉ nằm ở backend — không bao giờ để ở frontend.</p>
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
        <p className="muted">Hiện có {s.generated.length} component đã tạo, {s.favorites.length} yêu thích, {s.jobs.length} lượt tạo trong lịch sử (lưu ở localStorage khóa <code>dailyui.lab.v1</code>). Khi backend được kết nối, dữ liệu này sẽ đồng bộ lên MongoDB qua API.</p>
      </section>
    </div>
  );
}
