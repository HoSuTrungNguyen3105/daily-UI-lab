import { describe, expect, it } from 'vitest';
import { PROVIDER_META, buildChatRequest, buildModelsRequest, buildSakanaProxyPayload, parseComponentJson, parseModelsResponse, providerMeta, sakanaProxyUrl } from '../lib/lab/providers';
import { DEFAULT_PROVIDERS, updateProvider } from '../lib/lab/store';

const persistedGroq = () => JSON.parse(localStorage.getItem('dailyui.lab.v1') ?? '{}').settings.aiProviders.groq;

describe('AI providers', () => {
  it('có đủ 4 nhà cung cấp: OpenAI, Groq, Ollama, Sakana AI', () => {
    expect(PROVIDER_META.map((m) => m.id)).toEqual(['openai', 'groq', 'ollama', 'sakana']);
    expect(DEFAULT_PROVIDERS.groq.baseUrl).toContain('api.groq.com');
    expect(DEFAULT_PROVIDERS.ollama.baseUrl).toBe('http://localhost:11434');
    expect(DEFAULT_PROVIDERS.sakana.baseUrl).toContain('sakana');
  });
  it('OpenAI/Groq dùng chuẩn chat completions kèm Bearer key', () => {
    const cfg = { ...DEFAULT_PROVIDERS.groq, enabled: true, apiKey: 'gsk_test', model: 'llama-3.3-70b-versatile' };
    const req = buildChatRequest(providerMeta('groq'), cfg, 'tạo nút bấm');
    expect(req.url).toBe('https://api.groq.com/openai/v1/chat/completions');
    expect(req.headers.Authorization).toBe('Bearer gsk_test');
    expect((req.body as { model: string }).model).toBe('llama-3.3-70b-versatile');
  });
  it('Ollama dùng /api/chat và không bắt buộc key', () => {
    const cfg = { ...DEFAULT_PROVIDERS.ollama, enabled: true, model: 'llama3.1' };
    const req = buildChatRequest(providerMeta('ollama'), cfg, 'tạo thẻ');
    expect(req.url).toBe('http://localhost:11434/api/chat');
    expect(req.headers.Authorization).toBeUndefined();
    expect((req.body as { stream: boolean }).stream).toBe(false);
  });
  it('parse được JSON component kể cả khi model bọc trong markdown', () => {
    const raw = 'Đây là kết quả:\n```json\n{"name":"Neon Button","jsxCode":"export function NeonButton() { return <button/>; }","cssCode":".x{}"}\n```';
    const d = parseComponentJson(raw);
    expect(d.name).toBe('Neon Button');
    expect(d.jsxCode).toContain('NeonButton');
    expect(d.usageExample).toContain('NeonButton');
  });
  it('JSON thiếu jsxCode thì báo lỗi rõ ràng', () => {
    expect(() => parseComponentJson('{"name":"X"}')).toThrow(/jsxCode/);
  });
  it('Sakana: payload đúng mẫu chính thức (model sakana-namazu, temperature 0.7, max_tokens 1024)', () => {
    expect(DEFAULT_PROVIDERS.sakana.model).toBe('sakana-namazu');
    const cfg = { ...DEFAULT_PROVIDERS.sakana, enabled: true, apiKey: 'sk-sakana-test' };
    const req = buildChatRequest(providerMeta('sakana'), cfg, 'xin chào');
    expect(req.url).toBe('https://api.sakana.ai/v1/chat/completions');
    expect(req.headers.Authorization).toBe('Bearer sk-sakana-test');
    const body = req.body as { model: string; temperature: number; max_tokens: number; messages: { role: string }[] };
    expect(body.model).toBe('sakana-namazu');
    expect(body.temperature).toBe(0.7);
    expect(body.max_tokens).toBe(1024);
    expect(body.messages.map((m) => m.role)).toEqual(['system', 'user']);
  });
  it('Danh sách model lấy từ API: Sakana gọi GET /v1/models kèm Bearer, parse data[].id', () => {
    const cfg = { ...DEFAULT_PROVIDERS.sakana, apiKey: 'sk-sakana-test' };
    const req = buildModelsRequest(providerMeta('sakana'), cfg);
    expect(req.url).toBe('https://api.sakana.ai/v1/models');
    expect(req.headers.Authorization).toBe('Bearer sk-sakana-test');
    expect(parseModelsResponse(providerMeta('sakana'), { data: [{ id: 'sakana-namazu' }, { id: 'sakana-x' }, {}] })).toEqual(['sakana-namazu', 'sakana-x']);
  });
  it('Danh sách model Ollama: GET /api/tags không cần key, parse models[].name', () => {
    const req = buildModelsRequest(providerMeta('ollama'), DEFAULT_PROVIDERS.ollama);
    expect(req.url).toBe('http://localhost:11434/api/tags');
    expect(req.headers.Authorization).toBeUndefined();
    expect(parseModelsResponse(providerMeta('ollama'), { models: [{ name: 'llama3.1' }, { name: 'qwen2.5' }] })).toEqual(['llama3.1', 'qwen2.5']);
  });
  it('Sakana đi qua cầu nối n8n: URL webhook đúng, payload chat/models đúng hình', () => {
    expect(sakanaProxyUrl('https://desktop-pnqioet.tail3bc25f.ts.net/')).toBe('https://desktop-pnqioet.tail3bc25f.ts.net/webhook/daily-ui-lab-sakana');
    const cfg = { ...DEFAULT_PROVIDERS.sakana, apiKey: 'sk-sakana-test' };
    const chat = buildSakanaProxyPayload('chat', cfg, { messages: [{ role: 'user', content: 'hi' }], temperature: 0.7, max_tokens: 1024 });
    expect(chat).toEqual({ mode: 'chat', apiKey: 'sk-sakana-test', model: 'sakana-namazu', messages: [{ role: 'user', content: 'hi' }], temperature: 0.7, max_tokens: 1024 });
    expect(buildSakanaProxyPayload('models', cfg)).toEqual({ mode: 'models', apiKey: 'sk-sakana-test' });
  });
  it('Lưu key kiểu MindFlow: chỉ ghi metadata thời gian, xoá key thì metadata cũng mất', () => {
    updateProvider('groq', { apiKey: 'gsk_secret_value' });
    const saved = persistedGroq();
    expect(saved.apiKey).toBe('gsk_secret_value');
    expect(saved.keyUpdatedAt).toBeTruthy();
    updateProvider('groq', { apiKey: '' });
    const cleared = persistedGroq();
    expect(cleared.apiKey).toBe('');
    expect(cleared.keyUpdatedAt).toBeUndefined();
  });
});
