import type { LabSettings, ProviderConfig, ProviderId } from './types';

// Multi-provider AI generation, called straight from the browser with the
// owner's own API keys (Settings page). Keys live only in this browser's
// localStorage and are sent only to the chosen provider — never to GitHub,
// n8n or any third party. OpenAI/Groq/Sakana use the OpenAI-compatible
// Chat Completions shape; Ollama uses its native /api/chat.

export interface ProviderMeta {
  id: ProviderId;
  name: string;
  keyRequired: boolean;
  keyPlaceholder: string;
  hint: string;
}

export const PROVIDER_META: ProviderMeta[] = [
  { id: 'openai', name: 'OpenAI', keyRequired: true, keyPlaceholder: 'sk-…', hint: 'Lấy key tại platform.openai.com/api-keys. Gọi theo chuẩn OpenAI Chat Completions.' },
  { id: 'groq', name: 'Groq', keyRequired: true, keyPlaceholder: 'gsk_…', hint: 'Lấy key tại console.groq.com/keys. Tương thích OpenAI API, tốc độ rất nhanh, có gói miễn phí.' },
  { id: 'ollama', name: 'Ollama (local)', keyRequired: false, keyPlaceholder: 'Không bắt buộc', hint: 'Chạy trên máy của bạn, key không bắt buộc. Cần cho phép trình duyệt gọi sang: đặt biến môi trường OLLAMA_ORIGINS=* rồi khởi động lại Ollama.' },
  { id: 'sakana', name: 'Sakana AI', keyRequired: true, keyPlaceholder: 'sk-sakana-…', hint: 'Sakana AI — payload đúng mẫu chính thức (temperature 0.7, max_tokens 1024). Vì api.sakana.ai chặn CORS trình duyệt nên app gọi qua workflow Sakana Proxy trong n8n của bạn (cần n8n đang chạy); model cũng tải qua cầu nối đó.' },
];

export const providerMeta = (id: ProviderId) => PROVIDER_META.find((m) => m.id === id)!;

export function isProviderReady(cfg: ProviderConfig, meta: ProviderMeta): boolean {
  return cfg.enabled && cfg.model.trim().length > 0 && (!meta.keyRequired || cfg.apiKey.trim().length > 0);
}

const SYSTEM_PROMPT = [
  'Bạn là AI tạo UI component cho Daily UI Lab.',
  'Trả về DUY NHẤT một JSON object (không kèm chữ nào khác, không markdown) với các field:',
  'name, description (tiếng Việt), category, animationType, tags (mảng), jsxCode, cssCode, usageExample.',
  'jsxCode: một React component có named export, chỉ dùng React cơ bản, không import thư viện ngoài.',
  'cssCode: CSS thuần đi kèm. Cấm eval, dangerouslySetInnerHTML, document.cookie, window.location.',
].join(' ');

export interface ChatRequest { url: string; headers: Record<string, string>; body: unknown }

export function buildChatRequest(meta: ProviderMeta, cfg: ProviderConfig, userPrompt: string): ChatRequest {
  const base = cfg.baseUrl.replace(/\/+$/, '');
  const messages = [
    { role: 'system', content: SYSTEM_PROMPT },
    { role: 'user', content: 'Tạo một UI component theo yêu cầu: ' + userPrompt },
  ];
  if (meta.id === 'ollama') {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (cfg.apiKey.trim()) headers.Authorization = `Bearer ${cfg.apiKey.trim()}`;
    return { url: `${base}/api/chat`, headers, body: { model: cfg.model.trim(), messages, stream: false } };
  }
  const body: Record<string, unknown> = { model: cfg.model.trim(), messages, temperature: 0.7 };
  // Sakana sample payload (api.sakana.ai) includes max_tokens; keep the other providers untouched.
  if (meta.id === 'sakana') body.max_tokens = 1024;
  return {
    url: `${base}/chat/completions`,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${cfg.apiKey.trim()}` },
    body,
  };
}

export interface ComponentDraft {
  name: string; description: string; category: string; animationType: string;
  tags: string[]; jsxCode: string; cssCode: string; usageExample: string;
}

/** Extract and validate the component JSON from a model reply (handles code fences / surrounding text). */
export function parseComponentJson(text: string): ComponentDraft {
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start < 0 || end <= start) throw new Error('Model không trả JSON hợp lệ.');
  let obj: Record<string, unknown>;
  try { obj = JSON.parse(text.slice(start, end + 1)) as Record<string, unknown>; }
  catch { throw new Error('Không đọc được JSON model trả về.'); }
  const str = (v: unknown, fallback = '') => (typeof v === 'string' && v.trim() ? v : fallback);
  const draft: ComponentDraft = {
    name: str(obj.name, 'AI Component'),
    description: str(obj.description, 'Component do AI tạo.'),
    category: str(obj.category, 'Cards'),
    animationType: str(obj.animationType, 'Custom'),
    tags: Array.isArray(obj.tags) ? obj.tags.filter((t): t is string => typeof t === 'string').slice(0, 6) : ['ai'],
    jsxCode: str(obj.jsxCode),
    cssCode: str(obj.cssCode, '/* (model không trả CSS) */'),
    usageExample: str(obj.usageExample),
  };
  if (!draft.jsxCode) throw new Error('Model trả JSON nhưng thiếu jsxCode.');
  if (!draft.usageExample) draft.usageExample = `<${draft.name.replace(/[^A-Za-z0-9]/g, '')} />`;
  return draft;
}

function extractReplyText(meta: ProviderMeta, data: unknown): string {
  const d = data as { choices?: { message?: { content?: string } }[]; message?: { content?: string } };
  if (meta.id === 'ollama') return d.message?.content ?? '';
  return d.choices?.[0]?.message?.content ?? '';
}

/** Call the chosen provider and return a validated-shape draft. Throws Error with a Vietnamese message. */
export async function generateWithProvider(settings: LabSettings, id: ProviderId, userPrompt: string): Promise<ComponentDraft> {
  const meta = providerMeta(id);
  const cfg = settings.aiProviders[id];
  if (!isProviderReady(cfg, meta)) throw new Error(`${meta.name} chưa sẵn sàng: kiểm tra Cài đặt (bật nhà cung cấp, nhập key và model).`);
  const req = buildChatRequest(meta, cfg, userPrompt);
  if (id === 'sakana') {
    // api.sakana.ai does not send CORS headers, so browsers block direct calls.
    // Route through the owner's own n8n (Sakana Proxy workflow) instead.
    const body = req.body as { messages: unknown };
    const data = await callSakanaProxy(settings.n8nBaseUrl, buildSakanaProxyPayload('chat', cfg, { messages: body.messages, temperature: 0.7, max_tokens: 1024 }));
    const text = extractReplyText(meta, data);
    if (!text) throw new Error('Sakana trả về rỗng qua cầu nối n8n — thử model khác hoặc diễn đạt lại yêu cầu.');
    return parseComponentJson(text);
  }
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 60_000);
  let res: Response;
  try {
    res = await fetch(req.url, { method: 'POST', headers: req.headers, body: JSON.stringify(req.body), signal: ctrl.signal });
  } catch {
    throw new Error(`Không kết nối được ${meta.name} (${req.url}). Kiểm tra mạng/Base URL${meta.id === 'ollama' ? ' và OLLAMA_ORIGINS=*' : ''}.`);
  } finally { clearTimeout(timer); }
  if (!res.ok) {
    if (res.status === 401 || res.status === 403) throw new Error(`${meta.name} từ chối key (HTTP ${res.status}) — kiểm tra lại API key trong Cài đặt.`);
    if (res.status === 404) throw new Error(`${meta.name} trả 404 — kiểm tra Base URL và tên model (${cfg.model}).`);
    if (res.status === 429) throw new Error(`${meta.name} báo quá giới hạn (429) — thử lại sau.`);
    throw new Error(`${meta.name} trả lỗi HTTP ${res.status}.`);
  }
  const data = await res.json().catch(() => null);
  const text = data ? extractReplyText(meta, data) : '';
  if (!text) throw new Error(`${meta.name} trả về rỗng — thử model khác hoặc diễn đạt lại yêu cầu.`);
  return parseComponentJson(text);
}

// --- Sakana via the owner's n8n proxy (api.sakana.ai blocks browsers via CORS) ---

export const SAKANA_PROXY_PATH = 'daily-ui-lab-sakana';
export const sakanaProxyUrl = (n8nBaseUrl: string) => `${n8nBaseUrl.trim().replace(/\/+$/, '')}/webhook/${SAKANA_PROXY_PATH}`;

export interface SakanaProxyPayload {
  mode: 'chat' | 'models';
  apiKey: string;
  model?: string;
  messages?: unknown;
  temperature?: number;
  max_tokens?: number;
}

export function buildSakanaProxyPayload(mode: 'chat' | 'models', cfg: ProviderConfig, chat?: { messages: unknown; temperature: number; max_tokens: number }): SakanaProxyPayload {
  if (mode === 'models') return { mode, apiKey: cfg.apiKey.trim() };
  return { mode, apiKey: cfg.apiKey.trim(), model: cfg.model.trim(), messages: chat?.messages, temperature: chat?.temperature ?? 0.7, max_tokens: chat?.max_tokens ?? 1024 };
}

async function callSakanaProxy(n8nBaseUrl: string, payload: SakanaProxyPayload): Promise<unknown> {
  const url = sakanaProxyUrl(n8nBaseUrl);
  let res: Response;
  try {
    res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
  } catch {
    throw new Error(`Không gọi được cầu nối n8n cho Sakana (${url}). Kiểm tra n8n đang chạy và Tailscale Funnel đang mở.`);
  }
  const data = (await res.json().catch(() => null)) as { message?: string; error?: unknown } | null;
  if (data && typeof data.message === 'string' && /not registered|must be active/i.test(data.message)) {
    throw new Error('Workflow "Daily UI Lab — Sakana Proxy" chưa được bật (Active) trong n8n — mở n8n, Active workflow đó rồi thử lại.');
  }
  if (!res.ok || !data) throw new Error(`Cầu nối n8n trả lỗi HTTP ${res.status} khi gọi Sakana.`);
  const errText = data.error ? (typeof data.error === 'string' ? data.error : JSON.stringify(data.error)) : '';
  if (errText) {
    if (/401|403|invalid api key|authentication/i.test(errText)) throw new Error('Sakana từ chối key (401) — kiểm tra lại API key Sakana trong Cài đặt.');
    if (/404/.test(errText)) throw new Error('Sakana trả 404 qua cầu nối — kiểm tra model đã chọn.');
    if (/429/.test(errText)) throw new Error('Sakana báo quá giới hạn (429) — thử lại sau.');
    throw new Error(`Sakana báo lỗi qua cầu nối n8n: ${errText.slice(0, 160)}`);
  }
  return data;
}

export interface ModelsRequest { url: string; headers: Record<string, string> }

/** Model list comes from the provider's own API — never typed by hand. */
export function buildModelsRequest(meta: ProviderMeta, cfg: ProviderConfig): ModelsRequest {
  const base = cfg.baseUrl.trim().replace(/\/+$/, '');
  if (meta.id === 'ollama') return { url: `${base}/api/tags`, headers: {} };
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (cfg.apiKey.trim()) headers.Authorization = `Bearer ${cfg.apiKey.trim()}`;
  return { url: `${base}/models`, headers };
}

export function parseModelsResponse(meta: ProviderMeta, data: unknown): string[] {
  if (meta.id === 'ollama') {
    const d = data as { models?: { name?: string }[] };
    return (d.models ?? []).map((m) => m.name).filter((n): n is string => typeof n === 'string' && n.length > 0);
  }
  const d = data as { data?: { id?: string }[] };
  return (d.data ?? []).map((m) => m.id).filter((n): n is string => typeof n === 'string' && n.length > 0).sort();
}

/** Fetch the model list from the provider API. Throws Error with a Vietnamese message. */
export async function fetchProviderModels(meta: ProviderMeta, cfg: ProviderConfig, n8nBaseUrl?: string): Promise<string[]> {
  if (meta.keyRequired && !cfg.apiKey.trim()) throw new Error(`${meta.name}: cần lưu API key trước khi tải danh sách model.`);
  if (meta.id === 'sakana') {
    // Same CORS constraint as chat: go through the n8n Sakana Proxy.
    if (!n8nBaseUrl?.trim()) throw new Error('Thiếu địa chỉ n8n (Cài đặt → Tích hợp n8n) để gọi Sakana qua cầu nối.');
    const data = await callSakanaProxy(n8nBaseUrl, buildSakanaProxyPayload('models', cfg));
    const list = parseModelsResponse(meta, data);
    if (!list.length) throw new Error('Sakana không trả về model nào qua cầu nối n8n.');
    return list;
  }
  const req = buildModelsRequest(meta, cfg);
  let res: Response;
  try {
    res = await fetch(req.url, { method: 'GET', headers: req.headers });
  } catch {
    throw new Error(`Không kết nối được ${meta.name} (${req.url}). Kiểm tra mạng/Base URL${meta.id === 'ollama' ? ' và Ollama đã chạy chưa' : ''}.`);
  }
  if (!res.ok) {
    if (res.status === 401 || res.status === 403) throw new Error(`${meta.name} từ chối key (HTTP ${res.status}) — kiểm tra lại API key.`);
    if (res.status === 404) throw new Error(`${meta.name} không có endpoint danh sách model ở ${req.url} (404).`);
    throw new Error(`${meta.name} trả lỗi HTTP ${res.status} khi tải danh sách model.`);
  }
  const data = await res.json().catch(() => null);
  const list = data ? parseModelsResponse(meta, data) : [];
  if (!list.length) throw new Error(`${meta.name} không trả về model nào ở ${req.url}.`);
  return list;
}
