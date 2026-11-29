import { describe, expect, it } from 'vitest';
import { PROVIDER_META, buildChatRequest, parseComponentJson, providerMeta } from '../lib/lab/providers';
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
