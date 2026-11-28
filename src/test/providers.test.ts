import { describe, expect, it } from 'vitest';
import { PROVIDER_META, buildChatRequest, parseComponentJson, providerMeta } from '../lib/lab/providers';
import { DEFAULT_PROVIDERS } from '../lib/lab/store';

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
});
