import { describe, expect, it } from 'vitest';
import { STARTER_COMPONENTS } from '../lib/lab/catalog';
import { SAKUGA_COMPONENTS } from '../lib/lab/sakuga';
import { SAKUGA_PREVIEWS } from '../lib/lab/sakuga-previews';

describe('Sakuga-inspired set', () => {
  it('có đúng 12 component và đã nằm trong thư viện khởi đầu', () => {
    expect(SAKUGA_COMPONENTS).toHaveLength(12);
    expect(STARTER_COMPONENTS.length).toBe(9 + 12);
    for (const c of SAKUGA_COMPONENTS) expect(STARTER_COMPONENTS.some((s) => s.id === c.id)).toBe(true);
  });
  it('mỗi component có preview chạy thật + mã JSX/CSS đầy đủ', () => {
    for (const c of SAKUGA_COMPONENTS) {
      expect(SAKUGA_PREVIEWS[c.previewKey], c.slug).toBeTypeOf('function');
      expect(c.jsxCode.length).toBeGreaterThan(80);
      expect(c.cssCode.length).toBeGreaterThan(80);
      expect(c.status).toBe('published');
    }
  });
  it('slug không trùng với thư viện cũ', () => {
    const slugs = STARTER_COMPONENTS.map((c) => c.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });
});
