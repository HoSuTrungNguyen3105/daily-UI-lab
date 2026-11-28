// Deterministic client-side validation for generated code (docs/TASKS.md §6).
// This is the browser-side subset: syntax balance, forbidden patterns, CSS sanity.
// Full compile/render validation runs in the isolated preview + backend pipeline.
export interface ValidationCheck { name: string; pass: boolean; detail: string }
export interface ValidationResult { ok: boolean; checks: ValidationCheck[]; summary: string }

const FORBIDDEN: { re: RegExp; label: string }[] = [
  { re: /\beval\s*\(/, label: 'eval()' },
  { re: /new\s+Function\s*\(/, label: 'new Function()' },
  { re: /dangerouslySetInnerHTML/, label: 'dangerouslySetInnerHTML' },
  { re: /document\.cookie/, label: 'document.cookie' },
  { re: /localStorage\.(get|set)Item\(['"][^'"]*(token|password|secret)/i, label: 'đọc/ghi secret trong localStorage' },
  { re: /<script[\s>]/i, label: 'thẻ <script> trong mã nguồn' },
];

const balanced = (code: string, open: string, close: string): boolean => {
  let depth = 0;
  for (const ch of code) {
    if (ch === open) depth++;
    else if (ch === close) { depth--; if (depth < 0) return false; }
  }
  return depth === 0;
};

export function validateComponentCode(jsxCode: string, cssCode: string): ValidationResult {
  const checks: ValidationCheck[] = [];
  const jsx = jsxCode ?? '';
  const css = cssCode ?? '';

  checks.push({
    name: 'Mã JSX không rỗng', pass: jsx.trim().length >= 40,
    detail: jsx.trim().length >= 40 ? `${jsx.trim().length} ký tự` : 'Mã quá ngắn hoặc rỗng',
  });
  const hasExport = /export\s+(default\s+)?(function|const)\s+[A-Za-z]/.test(jsx);
  checks.push({
    name: 'Có component export được', pass: hasExport,
    detail: hasExport ? 'Tìm thấy export component/hook' : 'Thiếu `export function/const <Tên>`',
  });
  const bracesOk = balanced(jsx, '{', '}') && balanced(jsx, '(', ')') && balanced(jsx, '[', ']');
  checks.push({ name: 'Cân bằng ngoặc JSX', pass: bracesOk, detail: bracesOk ? '{ } ( ) [ ] cân bằng' : 'Ngoặc không cân bằng — lỗi cú pháp' });
  checks.push({
    name: 'Trả về JSX', pass: /return\s*\(?\s*</.test(jsx) || /=>\s*\(?\s*</.test(jsx),
    detail: /return\s*\(?\s*</.test(jsx) || /=>\s*\(?\s*</.test(jsx) ? 'Có JSX trong return' : 'Không thấy JSX được trả về',
  });
  const bad = FORBIDDEN.filter((f) => f.re.test(jsx));
  checks.push({
    name: 'Kiểm tra bảo mật', pass: bad.length === 0,
    detail: bad.length === 0 ? 'Không có mẫu nguy hiểm' : `Phát hiện: ${bad.map((b) => b.label).join(', ')}`,
  });
  const cssOk = balanced(css, '{', '}') && !/expression\s*\(/i.test(css) && !/javascript:/i.test(css);
  checks.push({
    name: 'CSS hợp lệ cơ bản', pass: cssOk && css.trim().length > 0,
    detail: cssOk ? (css.trim().length > 0 ? 'Ngoặc CSS cân bằng, không có expression/javascript:' : 'CSS rỗng') : 'CSS không cân bằng hoặc chứa mẫu cấm',
  });
  const hooksOk = !/use(State|Effect|Ref|Memo|Callback)\s*\(/.test(jsx) || /from\s+['"]react['"]/.test(jsx);
  checks.push({
    name: 'Import React hooks đúng', pass: hooksOk,
    detail: hooksOk ? 'Hooks khớp import react' : 'Dùng hooks nhưng chưa import từ react',
  });

  const failed = checks.filter((c) => !c.pass);
  return {
    ok: failed.length === 0,
    checks,
    summary: failed.length === 0 ? `Đạt ${checks.length}/${checks.length} kiểm tra` : `Trượt ${failed.length}/${checks.length}: ${failed.map((c) => c.name).join(', ')}`,
  };
}
