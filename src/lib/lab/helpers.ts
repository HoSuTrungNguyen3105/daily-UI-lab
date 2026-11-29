import type { UiComponent } from './types';

// Small browser helpers shared by the lab pages (no backend involved).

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
