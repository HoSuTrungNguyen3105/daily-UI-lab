import { slugify, type GenerationIdea, type UiComponent } from './types';
import { validateComponentCode, type ValidationResult } from './validation';
import { uid } from './store';

// Local generation pipeline (docs/TASKS.md §5): Planner → Duplicate check →
// Generator → Validation. The same pipeline shape is used by the backend/n8n
// flow; locally it runs template-based generation and is labelled honestly
// as "local-generator" in component metadata — it never claims to be an AI model.

export interface PlannedIdea {
  title: string; concept: string; category: string; uniquenessNotes: string;
  template: 'gen-tilt-card' | 'gen-glow-button' | 'gen-progress-ring';
  accent: string; label: string; value: string;
}

const ACCENTS = ['#6d5cff', '#0ea5e9', '#22c55e', '#f59e0b', '#ec4899', '#14b8a6', '#f43f5e', '#8b5cf6'];
const CONCEPTS: Omit<PlannedIdea, 'accent'>[] = [
  { title: 'Thẻ KPI nghiêng 3D theo chuột', concept: 'Thẻ chỉ số dashboard nghiêng theo vị trí con trỏ, viền phát sáng theo màu chủ đạo.', category: 'Dashboard', uniquenessNotes: 'Khác Glass Stat Card ở cơ chế nghiêng quanh tâm + viền accent động.', template: 'gen-tilt-card', label: 'Tỷ lệ chuyển đổi', value: '4.8% · +0.6 tuần này' },
  { title: 'Nút CTA phát sáng theo nhịp', concept: 'Nút hành động chính với quầng sáng lan tỏa, tăng độ tương phản khi hover.', category: 'Buttons', uniquenessNotes: 'Không dùng hiệu ứng magnetic; tập trung vào glow và nhịp sáng.', template: 'gen-glow-button', label: 'Dùng thử miễn phí', value: '' },
  { title: 'Vòng tiến độ mục tiêu tháng', concept: 'Vòng tròn SVG chạy số phần trăm theo thời gian thực, đổi màu theo accent.', category: 'Data Viz', uniquenessNotes: 'Dạng vòng khác hẳn sparkline đường thẳng của thư viện khởi đầu.', template: 'gen-progress-ring', label: 'Mục tiêu tháng', value: '' },
  { title: 'Thẻ hồ sơ dự án nghiêng nhẹ', concept: 'Thẻ dự án nghiêng 3D nhẹ, hiển thị trạng thái và tiến độ ngay trên mặt thẻ.', category: 'Cards', uniquenessNotes: 'Nghiêng nhẹ 16° tối đa, ưu tiên đọc nội dung hơn hiệu ứng.', template: 'gen-tilt-card', label: 'Dự án đang chạy', value: '12 dự án · 3 sắp đến hạn' },
  { title: 'Nút tải lên phát sáng', concept: 'Nút upload với glow xanh, trạng thái rõ ràng cho thao tác chính của form.', category: 'Forms', uniquenessNotes: 'Bối cảnh form/upload khác CTA marketing của các nút trước.', template: 'gen-glow-button', label: 'Tải tài liệu lên', value: '' },
  { title: 'Vòng hoàn thành khóa học', concept: 'Vòng tiến độ cho trang học tập, phần trăm tăng dần mô phỏng quá trình hoàn thành.', category: 'Data Viz', uniquenessNotes: 'Ngữ cảnh học tập + nhãn khóa học, khác vòng mục tiêu tháng.', template: 'gen-progress-ring', label: 'Khóa học React', value: '' },
];

export function planIdea(existingTitles: string[], seed = Date.now()): PlannedIdea {
  const used = new Set(existingTitles.map((t) => t.toLowerCase()));
  const fresh = CONCEPTS.filter((c) => !used.has(c.title.toLowerCase()));
  const pool = fresh.length > 0 ? fresh : CONCEPTS;
  const pick = pool[Math.abs(seed) % pool.length];
  return { ...pick, accent: ACCENTS[Math.abs(seed >> 3) % ACCENTS.length] };
}

const NAME_CLEAN = (t: string) => t.replace(/[^\p{L}\p{N} ]/gu, '').trim();

export function generateFromIdea(idea: PlannedIdea, prompt: string, model: string): { component: UiComponent; validation: ValidationResult } {
  const name = NAME_CLEAN(idea.title) || 'Generated Component';
  const id = uid('cmp');
  const jsx = templateJsx(idea);
  const css = templateCss(idea);
  const validation = validateComponentCode(jsx, css);
  const now = new Date().toISOString();
  const component: UiComponent = {
    id, name, slug: `${slugify(name)}-${id.slice(-5)}`,
    description: idea.concept, category: idea.category,
    tags: ['generated', idea.template.replace('gen-', ''), 'daily-ui'],
    framework: 'React', animationType: idea.template === 'gen-progress-ring' ? 'Animated progress' : idea.template === 'gen-glow-button' ? 'Glow pulse' : '3D tilt',
    previewKey: idea.template, previewConfig: { accent: idea.accent, label: idea.label, value: idea.value },
    jsxCode: jsx, cssCode: css, dependencies: [],
    usageExample: `<${pascal(name)} />`,
    generatedBy: model, generationId: undefined,
    status: validation.ok ? 'pending_review' : 'failed',
    favoritesCount: 0, createdAt: now, source: 'generated',
  };
  void prompt;
  return { component, validation };
}

export function generateFromPrompt(prompt: string, existingTitles: string[], model: string): { component: UiComponent; validation: ValidationResult; idea: PlannedIdea } {
  const p = prompt.toLowerCase();
  let idea = planIdea(existingTitles);
  if (/vòng|tiến độ|progress|ring|%/.test(p)) idea = { ...idea, ...CONCEPTS[2], accent: idea.accent };
  else if (/nút|button|cta|glow|phát sáng/.test(p)) idea = { ...idea, ...CONCEPTS[1], accent: idea.accent };
  else if (/thẻ|card|dashboard|kpi|thống kê/.test(p)) idea = { ...idea, ...CONCEPTS[0], accent: idea.accent };
  if (prompt.trim().length >= 12) idea = { ...idea, concept: `${idea.concept} Yêu cầu gốc: “${prompt.trim()}”` };
  const out = generateFromIdea(idea, prompt, model);
  return { ...out, idea };
}

const pascal = (s: string) => s.split(/\s+/).map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join('').replace(/[^\p{L}\p{N}]/gu, '') || 'GeneratedCard';

function templateJsx(idea: PlannedIdea): string {
  const name = pascal(NAME_CLEAN(idea.title));
  if (idea.template === 'gen-glow-button') return `import { useState } from 'react';

export function ${name}({ label = '${idea.label}' }) {
  const [pressed, setPressed] = useState(false);
  return (
    <button className="gen-glow" aria-pressed={pressed} onClick={() => setPressed(!pressed)}>
      {label}
    </button>
  );
}`;
  if (idea.template === 'gen-progress-ring') return `import { useEffect, useState } from 'react';

export function ${name}({ label = '${idea.label}', target = 92 }) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setValue((v) => (v >= target ? target : v + 2)), 60);
    return () => clearInterval(id);
  }, [target]);
  const r = 52; const c = 2 * Math.PI * r;
  return (
    <div className="gen-ring">
      <svg width="140" height="140">
        <circle cx="70" cy="70" r={r} className="gen-ring__bg" />
        <circle cx="70" cy="70" r={r} className="gen-ring__fg" strokeDasharray={c} strokeDashoffset={c - (c * value) / 100} />
      </svg>
      <strong>{value}%</strong><span>{label}</span>
    </div>
  );
}`;
  return `import { useRef, useState } from 'react';

export function ${name}({ label = '${idea.label}', value = '${idea.value}' }) {
  const ref = useRef(null);
  const [t, setT] = useState({ rx: 0, ry: 0 });
  const onMove = (e) => {
    const r = ref.current.getBoundingClientRect();
    setT({ rx: -((e.clientY - r.top) / r.height - 0.5) * 16, ry: ((e.clientX - r.left) / r.width - 0.5) * 16 });
  };
  return (
    <div ref={ref} className="gen-tilt" onMouseMove={onMove} onMouseLeave={() => setT({ rx: 0, ry: 0 })}
      style={{ transform: \`perspective(700px) rotateX(\${t.rx}deg) rotateY(\${t.ry}deg)\` }}>
      <span>${idea.category}</span><strong>{label}</strong><p>{value}</p>
    </div>
  );
}`;
}

function templateCss(idea: PlannedIdea): string {
  if (idea.template === 'gen-glow-button') return `.gen-glow {
  padding: 14px 32px; border: 0; border-radius: 999px; cursor: pointer;
  background: ${idea.accent}; color: #fff; font-weight: 600;
  box-shadow: 0 0 32px ${idea.accent}88; transition: box-shadow .25s, transform .15s;
}
.gen-glow:hover { box-shadow: 0 0 48px ${idea.accent}cc; transform: translateY(-1px); }`;
  if (idea.template === 'gen-progress-ring') return `.gen-ring { position: relative; width: 140px; text-align: center; }
.gen-ring svg { transform: rotate(-90deg); }
.gen-ring__bg { fill: none; stroke: #26304d; stroke-width: 10; }
.gen-ring__fg { fill: none; stroke: ${idea.accent}; stroke-width: 10; stroke-linecap: round; transition: stroke-dashoffset .2s; }
.gen-ring strong { position: absolute; inset: 44px 0 auto; font-size: 24px; }`;
  return `.gen-tilt {
  width: 250px; padding: 20px; border-radius: 18px; color: #eef;
  background: linear-gradient(135deg, ${idea.accent}33, rgba(255,255,255,.04));
  border: 1px solid ${idea.accent}; transition: transform .15s ease-out;
  display: flex; flex-direction: column; gap: 6px;
}
.gen-tilt strong { font-size: 20px; }`;
}

export const ideaRecord = (idea: PlannedIdea, status: GenerationIdea['status']): GenerationIdea => ({
  id: uid('idea'), title: idea.title, concept: idea.concept, category: idea.category,
  uniquenessNotes: idea.uniquenessNotes, status, createdAt: new Date().toISOString(),
});
