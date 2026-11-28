import { updateSettings, useLabState } from '../../lib/lab/store';

export default function Settings() {
  const s = useLabState();
  const st = s.settings;
  return (
    <div className="page">
      <header className="page-head"><h1>Cài đặt</h1><p className="muted">Cài đặt được lưu trên trình duyệt này và dùng chung cho Generator, hàng chờ duyệt và Tự động hóa.</p></header>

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
