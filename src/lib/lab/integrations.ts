import type { LabSettings, UiComponent } from './types';

// Client-side integrations via the user's n8n instance (Tailscale Funnel).
// The browser never holds Google/GitHub credentials: it only POSTs component
// payloads to n8n webhooks. n8n (with the owner's Google + GitHub credentials)
// writes the Google Doc and pushes files to GitHub main, which triggers deploy.
export const WEBHOOK_SAVE_DOC = 'daily-ui-lab-save-doc';
export const WEBHOOK_APPROVE = 'daily-ui-lab-approve';

const trim = (b: string) => b.replace(/\/+$/, '');
export const webhookUrl = (settings: LabSettings, path: string) => `${trim(settings.n8nBaseUrl)}/webhook/${path}`;

/** Plain-text rendering of a component for appending into a Google Doc. */
export function buildDocText(c: UiComponent): string {
  return [
    `——— ${c.name} ———`,
    `Danh mục: ${c.category} · Hiệu ứng: ${c.animationType} · Framework: ${c.framework}`,
    `Mô tả: ${c.description}`,
    `Trạng thái: ${c.status} · Tạo bởi: ${c.generatedBy} · ${new Date(c.createdAt).toLocaleString('vi-VN')}`,
    `Tags: ${c.tags.join(', ')}`,
    '',
    'JSX:',
    c.jsxCode,
    '',
    'CSS:',
    c.cssCode,
    '',
    `Ví dụ dùng: ${c.usageExample}`,
    `Dependencies: ${c.dependencies.length ? c.dependencies.join(', ') : 'không có'}`,
    '',
  ].join('\n');
}

/** Files that represent a component in the GitHub repo (under src/generated/). */
export function buildGithubFiles(c: UiComponent): { path: string; content: string }[] {
  return [
    { path: `src/generated/${c.slug}.tsx`, content: c.jsxCode },
    { path: `src/generated/${c.slug}.css`, content: c.cssCode },
  ];
}

export interface SendResult { ok: boolean; detail: string }

async function postWebhook(settings: LabSettings, path: string, payload: unknown): Promise<SendResult> {
  if (!settings.n8nBaseUrl) return { ok: false, detail: 'Chưa cấu hình địa chỉ n8n trong Cài đặt.' };
  const url = webhookUrl(settings, path);
  try {
    const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    if (r.ok) return { ok: true, detail: `n8n đã nhận (${url}).` };
    return { ok: false, detail: `n8n trả HTTP ${r.status} tại ${url}. Kiểm tra workflow đã Active và đúng đường webhook.` };
  } catch {
    return { ok: false, detail: `Không gọi được ${url}. Kiểm tra n8n đang chạy và Tailscale Funnel đang bật (tailscale funnel --bg 5678).` };
  }
}

/** Step 1 of the owner's flow: AI-generated component → Google Doc (via n8n). */
export function saveComponentToGoogleDoc(settings: LabSettings, c: UiComponent): Promise<SendResult> {
  return postWebhook(settings, WEBHOOK_SAVE_DOC, {
    action: 'save_to_google_doc',
    googleDocId: settings.googleDocId || null,
    component: {
      id: c.id, name: c.name, slug: c.slug, description: c.description, category: c.category,
      tags: c.tags, animationType: c.animationType, status: c.status, generatedBy: c.generatedBy,
      createdAt: c.createdAt, jsxCode: c.jsxCode, cssCode: c.cssCode, usageExample: c.usageExample,
      dependencies: c.dependencies,
    },
    docText: buildDocText(c),
  });
}

/** Step 2: on approval → push component files to GitHub main via n8n → Actions deploy. */
export function pushComponentToGithub(settings: LabSettings, c: UiComponent): Promise<SendResult> {
  return postWebhook(settings, WEBHOOK_APPROVE, {
    action: 'approve_publish',
    repo: settings.githubRepo,
    branch: settings.githubBranch,
    message: `feat(generated): publish ${c.name} (${c.slug})`,
    component: { id: c.id, name: c.name, slug: c.slug, status: c.status },
    files: buildGithubFiles(c),
    deploy: { via: 'n8n-triggers-github-actions', workflow: 'deploy.yml', script: 'npm run deploy', note: 'Workflow n8n tự gọi workflow_dispatch của deploy.yml ngay sau khi push lên main.' },
  });
}

/** Reachability check for the n8n instance (no credentials involved). */
export async function checkN8n(settings: LabSettings): Promise<SendResult> {
  if (!settings.n8nBaseUrl) return { ok: false, detail: 'Chưa cấu hình địa chỉ n8n.' };
  try {
    await fetch(trim(settings.n8nBaseUrl), { mode: 'no-cors' });
    return { ok: true, detail: `n8n phản hồi tại ${trim(settings.n8nBaseUrl)} (kiểm tra mức kết nối, không kèm thông tin đăng nhập).` };
  } catch {
    return { ok: false, detail: `Không tới được ${trim(settings.n8nBaseUrl)}. Kiểm tra Docker n8n + Tailscale Funnel trên máy của bạn.` };
  }
}
