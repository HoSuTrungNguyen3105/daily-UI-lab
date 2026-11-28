import type { UiComponent } from './types';

// Backend API client (docs/TASKS.md §9). Used only when a base URL is configured
// (Settings in the app, or VITE_DAILYUI_API_URL at build time). Every call fails
// soft: callers fall back to the local store and surface an honest status.
export interface AutomationStatus {
  connected: boolean;
  detail: string;
  workflowStatus?: string;
  lastExecution?: string;
  nextExecution?: string;
  totalGenerated?: number;
  successful?: number;
  failed?: number;
}

const trim = (b: string) => b.replace(/\/+$/, '');

export async function fetchRemoteComponents(base: string): Promise<UiComponent[] | null> {
  if (!base) return null;
  try {
    const r = await fetch(`${trim(base)}/api/v1/daily-ui/components`, { headers: { Accept: 'application/json' } });
    if (!r.ok) return null;
    const data = await r.json();
    return Array.isArray(data) ? (data as UiComponent[]) : null;
  } catch { return null; }
}

export async function fetchAutomationStatus(base: string): Promise<AutomationStatus> {
  if (!base) return { connected: false, detail: 'Chưa cấu hình địa chỉ backend (vào Cài đặt để nhập API base URL). Trạng thái n8n chỉ hiển thị khi backend đã kết nối.' };
  try {
    const r = await fetch(`${trim(base)}/api/v1/daily-ui/automation/status`, { headers: { Accept: 'application/json' } });
    if (!r.ok) return { connected: false, detail: `Backend trả HTTP ${r.status} cho /automation/status.` };
    const data = (await r.json()) as Partial<AutomationStatus>;
    return { connected: true, detail: 'Đã kết nối backend.', ...data };
  } catch {
    return { connected: false, detail: 'Không gọi được backend ở địa chỉ đã cấu hình. Kiểm tra backend/n8n đang chạy rồi thử lại.' };
  }
}

export async function triggerRemoteGeneration(base: string): Promise<{ ok: boolean; detail: string }> {
  if (!base) return { ok: false, detail: 'Chưa cấu hình backend.' };
  try {
    const r = await fetch(`${trim(base)}/api/v1/daily-ui/automation/trigger`, { method: 'POST', headers: { Accept: 'application/json' } });
    return { ok: r.ok, detail: r.ok ? 'Đã gửi yêu cầu tạo tới backend.' : `Backend trả HTTP ${r.status}.` };
  } catch { return { ok: false, detail: 'Không gọi được backend.' }; }
}

export async function copyText(text: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(text); return true; }
  catch {
    const ta = document.createElement('textarea');
    ta.value = text; document.body.appendChild(ta); ta.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch { ok = false; }
    ta.remove(); return ok;
  }
}

export const aiPromptFor = (c: UiComponent): string =>
  `Hãy tích hợp component "${c.name}" (${c.framework}) vào dự án của tôi.\nMô tả: ${c.description}\nDanh mục: ${c.category} · Hiệu ứng: ${c.animationType}\nDependencies: ${c.dependencies.length ? c.dependencies.join(', ') : 'không có'}\n\nJSX:\n\`\`\`jsx\n${c.jsxCode}\n\`\`\`\n\nCSS:\n\`\`\`css\n${c.cssCode}\n\`\`\`\n\nVí dụ dùng: ${c.usageExample}\nGiữ nguyên hành vi và style, chỉ đổi nội dung/props theo dữ liệu thật của dự án.`;
