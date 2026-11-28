import { describe, expect, it } from 'vitest';
import { STARTER_COMPONENTS } from '../lib/lab/catalog';
import { generateFromPrompt, planIdea } from '../lib/lab/generator';
import { slugify } from '../lib/lab/types';
import { validateComponentCode } from '../lib/lab/validation';

describe('Starter library', () => {
  it('có ít nhất 8 component, id/slug không trùng, tất cả đã xuất bản', () => {
    expect(STARTER_COMPONENTS.length).toBeGreaterThanOrEqual(8);
    expect(new Set(STARTER_COMPONENTS.map((c) => c.id)).size).toBe(STARTER_COMPONENTS.length);
    expect(new Set(STARTER_COMPONENTS.map((c) => c.slug)).size).toBe(STARTER_COMPONENTS.length);
    for (const c of STARTER_COMPONENTS) expect(c.status).toBe('published');
  });
  it('mọi component khởi đầu đều qua kiểm tra mã', () => {
    for (const c of STARTER_COMPONENTS) {
      const v = validateComponentCode(c.jsxCode, c.cssCode);
      expect(v.ok, `${c.name}: ${v.summary}`).toBe(true);
    }
  });
});

describe('Validation', () => {
  it('chặn mã nguy hiểm và ngoặc lệch', () => {
    expect(validateComponentCode('export function X() { return <button onClick={() => eval("1")} />; }', '.a{color:red}').ok).toBe(false);
    expect(validateComponentCode('export function X() { return <div>; ', '.a{color:red}').ok).toBe(false);
    expect(validateComponentCode('', '').ok).toBe(false);
  });
});

describe('Generator pipeline', () => {
  it('planner không lặp lại ý tưởng đã có', () => {
    const first = planIdea([], 3);
    const second = planIdea([first.title], 3);
    expect(second.title).not.toBe(first.title);
  });
  it('tạo component đạt kiểm tra và ở trạng thái chờ duyệt', () => {
    const { component, validation } = generateFromPrompt('Tạo thẻ dashboard thống kê', [], 'local-generator');
    expect(validation.ok).toBe(true);
    expect(component.status).toBe('pending_review');
    expect(component.jsxCode).toContain('export function');
  });
  it('slugify bỏ dấu tiếng Việt', () => {
    expect(slugify('Thẻ Thống Kê Đẹp')).toBe('the-thong-ke-dep');
  });
});
