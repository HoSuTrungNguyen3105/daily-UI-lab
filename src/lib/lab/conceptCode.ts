import type { Concept } from './concepts';

// Mã nguồn hiển thị ở cửa sổ code của trang chi tiết concept — viết mới cho Daily UI Lab,
// theo đúng cấu trúc 3 tab của trang gốc: index.html / style.css / script.js.

export interface ConceptCode { html: string; css: string; js: string }

const MICRO_HTML = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>20 Micro-interactions — Interactive Tutorial</title>
  <link rel="stylesheet" href="style.css" />
</head>
<body>
  <input type="checkbox" id="theme-toggle" hidden />
  <header class="top-bar">
    <span class="avatar"></span><span class="handle">@daily_ui_lab</span>
    <span class="chip">Animations</span>
    <label class="theme-btn" for="theme-toggle">🌙</label>
  </header>
  <h1><strong>20</strong> Micro-interactions</h1>
  <p class="sub">Learn with engaging visual lessons</p>
  <main class="grid">
    <section class="tile" data-demo="accordion">…</section>
    <section class="tile" data-demo="bell">…</section>
    <section class="tile" data-demo="goo">…</section>
    <section class="tile" data-demo="island">…</section>
    <section class="tile" data-demo="slider">…</section>
    <section class="tile" data-demo="voice">…</section>
    <section class="tile" data-demo="react">…</section>
    <section class="tile" data-demo="toast">…</section>
    <section class="tile" data-demo="refresh">…</section>
    <section class="tile" data-demo="reorder">…</section>
    <section class="tile" data-demo="pattern">…</section>
    <section class="tile" data-demo="undo">…</section>
    <section class="tile" data-demo="confirm">…</section>
    <section class="tile" data-demo="typing">…</section>
    <section class="tile" data-demo="tilt">…</section>
    <section class="tile" data-demo="press">…</section>
    <section class="tile" data-demo="battery">…</section>
    <section class="tile" data-demo="streak">…</section>
    <section class="tile" data-demo="cmd">…</section>
    <section class="tile" data-demo="swipe">…</section>
  </main>
  <p class="cta">Comment "CODE" for the full code</p>
  <footer class="bottom-bar">Learn &amp; build in the AI age</footer>
  <script src="script.js"></script>
</body>
</html>`;

const MICRO_CSS = `/* 20 Micro-interactions — style.css */
:root { --ink: #1c2430; --card: #fff; --line: #e7e2d6; }
body {
  font-family: 'Poppins', system-ui, sans-serif; color: var(--ink);
  background:
    radial-gradient(420px 260px at 12% 0%, rgba(255,61,46,.20), transparent 65%),
    radial-gradient(460px 300px at 88% 8%, rgba(255,214,10,.28), transparent 65%),
    linear-gradient(160deg, #fdf8ec, #f7efdd);
}
.grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; }
.tile {
  background: var(--card); border: 1px solid var(--line); border-radius: 16px;
  padding: 12px; box-shadow: 0 4px 14px rgba(28,36,48,.06);
}
.tile h2 { font-size: .95rem; text-align: center; }
.tile p  { font-size: .78rem; color: #6b7686; text-align: center; }
/* Bell ring */
@keyframes swing { 25% { transform: rotate(18deg); } 55% { transform: rotate(-14deg); } }
.bell.ringing { animation: swing .55s ease; }
/* Liquid tabs */
.tabs { position: relative; display: flex; }
.tabs .blob { position: absolute; inset: 4px auto 4px 4px; width: 33%;
  background: #7c3aed; border-radius: 999px;
  transition: transform .35s cubic-bezier(.6, 1.6, .4, 1); }
/* Typing dots */
.dots i { animation: blink 1s infinite; }
.dots i:nth-child(2) { animation-delay: .18s; }
@keyframes blink { 50% { opacity: 1; transform: translateY(-3px); } }`;

const MICRO_JS = `// 20 Micro-interactions — script.js
// Mỗi tile tự chạy theo vòng lặp; hover / click / drag / focus vào là người dùng chiếm quyền điều khiển.

// Bell ring — rung chuông + đếm badge
let unread = 0;
bell.addEventListener('click', () => {
  unread += 1;
  bell.classList.remove('ringing'); void bell.offsetWidth;
  bell.classList.add('ringing');
  badge.textContent = unread;
});

// Liquid tabs — blob kéo giãn sang tab được chọn
tabs.forEach((tab, i) => tab.addEventListener('click', () => {
  blob.style.transform = \`translateX(\${i * 100}%)\`;
}));

// Undo countdown — vòng đếm ngược 5 giây, bấm Undo để thu hồi
deleteBtn.addEventListener('click', () => {
  let left = 5;
  const timer = setInterval(() => {
    ring.textContent = --left;
    if (left === 0) { clearInterval(timer); row.remove(); }
  }, 1000);
  undoBtn.onclick = () => { clearInterval(timer); ring.textContent = ''; };
});

// Slide to confirm — kéo đủ 95% mới chốt, chưa đủ thì bật ngược lại
slider.addEventListener('pointerup', () => {
  if (slider.value >= 95) showPaid();
  else slider.value = 0; // elastic snap-back
});

// Pattern unlock — đúng mẫu thì mở khoá
const CORRECT = [0, 1, 2, 5, 8];
dots.forEach((dot, i) => dot.addEventListener('click', () => {
  path.push(i);
  if (!CORRECT.slice(0, path.length).every((v, j) => v === path[j])) reset('Wrong pattern');
  else if (path.length === CORRECT.length) show('Unlocked');
}));`;

export function conceptCode(c: Concept): ConceptCode {
  if (c.id === '20-micro-interactions') {
    return { html: MICRO_HTML, css: MICRO_CSS, js: MICRO_JS };
  }
  const kind = c.framework === 'react' ? 'React component' : 'Native HTML / CSS / JS';
  return {
    html: `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${c.title} — Concept</title>
  <link rel="stylesheet" href="style.css" />
</head>
<body>
  <!-- ${c.title} · ${c.category} · ${kind} -->
  <main class="concept" data-category="${c.category}">
    <h1>${c.title}</h1>
    <section class="demo" id="demo"><!-- live preview --></section>
  </main>
  <script src="script.js"></script>
</body>
</html>`,
    css: `/* ${c.title} — style.css */
.concept { font-family: 'Poppins', system-ui, sans-serif; color: #0b2545; }
.demo {
  background: #eef4fe; border: 1.5px solid #c9dcf7; border-radius: 18px;
  aspect-ratio: 1 / 1; display: grid; place-items: center;
  transition: border-color .15s ease;
}
.demo:hover { border-color: #7c3aed; }`,
    js: `// ${c.title} — script.js
const demo = document.getElementById('demo');
// Tương tác chính của concept "${c.title}" (${c.category}) gắn tại đây:
// hover / click / drag trên vùng .demo sẽ chiếm quyền điều khiển từ vòng lặp tự chạy.
demo.addEventListener('pointerenter', () => demo.classList.add('is-live'));
demo.addEventListener('pointerleave', () => demo.classList.remove('is-live'));`,
  };
}
