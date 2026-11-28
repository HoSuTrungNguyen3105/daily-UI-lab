import { describe, expect, it } from 'vitest';
import { STARTER_COMPONENTS } from '../lib/lab/catalog';
import { buildDocText, buildGithubFiles, webhookUrl, WEBHOOK_APPROVE, WEBHOOK_SAVE_DOC } from '../lib/lab/integrations';
import { DEFAULT_N8N_URL } from '../lib/lab/store';
import type { LabSettings } from '../lib/lab/types';

const settings = { n8nBaseUrl: DEFAULT_N8N_URL } as LabSettings;

describe('Integrations (n8n)', () => {
  it('URL n8n mặc định là instance Funnel của chủ repo', () => {
    expect(DEFAULT_N8N_URL).toBe('https://desktop-pnqioet.tail3bc25f.ts.net');
    expect(webhookUrl(settings, WEBHOOK_SAVE_DOC)).toBe('https://desktop-pnqioet.tail3bc25f.ts.net/webhook/daily-ui-lab-save-doc');
    expect(webhookUrl(settings, WEBHOOK_APPROVE)).toBe('https://desktop-pnqioet.tail3bc25f.ts.net/webhook/daily-ui-lab-approve');
  });
  it('doc text chứa đủ tên, JSX và CSS của component', () => {
    const c = STARTER_COMPONENTS[0];
    const text = buildDocText(c);
    expect(text).toContain(c.name);
    expect(text).toContain(c.jsxCode);
    expect(text).toContain(c.cssCode);
  });
  it('github files gồm đúng 2 file .tsx + .css dưới src/generated/', () => {
    const c = STARTER_COMPONENTS[0];
    const files = buildGithubFiles(c);
    expect(files).toHaveLength(2);
    expect(files[0].path).toBe(`src/generated/${c.slug}.tsx`);
    expect(files[1].path).toBe(`src/generated/${c.slug}.css`);
    expect(files[0].content).toBe(c.jsxCode);
  });
});
