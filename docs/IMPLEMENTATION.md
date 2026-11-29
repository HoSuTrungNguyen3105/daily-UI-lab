# Daily UI Lab — Báo cáo khảo sát & triển khai (theo docs/TASKS.md §2, §13, §14)

## 1. Khảo sát project cũ (Presale AI — frontend)

Repo khi nhận bàn giao **chỉ có frontend** (React 18 + TypeScript + Vite, react-router-dom 6), **không có backend, không có MongoDB, không có n8n** trong repo. README cũ tự ghi "Chưa có backend". Auth trong `src/lib/auth.tsx` là **mock** (5 tài khoản cứng, mật khẩu `123456`), các trang cũ gọi API không tồn tại.

| Nhóm | File | Quyết định |
|---|---|---|
| Giữ & dùng lại | `vite.config.ts`, `tsconfig.json`, `Dockerfile`, `nginx.conf`, React/router/vitest trong `package.json` | Giữ nguyên hạ tầng build/deploy |
| Thay thế | `src/App.tsx`, `src/main.tsx`, `src/components/Layout.tsx`, `src/styles.css`, `index.html`, `README.md`, `.env.example` | Viết lại theo Daily UI Lab |
| Xóa (khái niệm cũ) | `src/pages/{Dashboard,Leads,Projects,ProjectDetail,Approvals,Workflows,Audit,Login}.tsx`, `src/components/{Protected,Badge}.tsx`, `src/lib/{auth,rbac,socket,api,types}.ts(x)`, `src/test/{protected.test.tsx,rbac.test.ts}` | Xóa khỏi repo trong PR này |
| Thêm mới | `src/lib/lab/*`, `src/components/lab/ui.tsx`, `src/pages/lab/*`, `src/test/lab.test.ts`, các workflow trong `n8n/` | Toàn bộ tính năng Daily UI Lab |
| Dọn dependency | bỏ `axios`, `@tanstack/react-query`, `recharts`, `socket.io-client` | Không còn nơi dùng sau redesign; giảm bề mặt bảo trì |

**Lưu ý bảo mật:** `.env.example` cũ chứa một khóa API dạng thật (đã xóa trong PR này). Chủ repo nên thu hồi/xoay khóa đó vì nó đã nằm trong lịch sử git.

## 2. Kiến trúc mới

- Route trong app tính từ gốc basename: `/` (Discover) + 9 mục điều hướng đúng §4.1 (Daily Creations, Gallery, AI Generator, Playground, Favorites, Generation History, Automation, Settings) và trang chi tiết `/components/:id`. Trên GitHub Pages, basename `/daily-UI-lab/` (tên repo) được cộng tự động — URL đầy đủ dạng `hosutrungnguyen3105.github.io/daily-UI-lab/gallery`, chỉ một đoạn `daily-UI-lab`. F5 ở trang sâu: `public/404.html` lưu đường dẫn rồi trả về gốc, `index.html` khôi phục lại route trước khi router chạy (SPA fallback cho Pages).
- `src/lib/lab/types.ts` — model đúng §8 (component, generation job, idea, favorite, automation log, 7 trạng thái xuất bản §7).
- `src/lib/lab/catalog.ts` — thư viện khởi đầu: 9 component **thật, chạy được**, mã JSX/CSS trong trang chi tiết chính là mã của bản xem trước trực tiếp (`previews.tsx`).
- `src/lib/lab/validation.ts` — kiểm tra xác định phía client (§6): cú pháp/ngoặc, export, mẫu nguy hiểm (eval, cookie, dangerouslySetInnerHTML…), CSS.
- `src/lib/lab/generator.ts` — pipeline §5 chạy cục bộ: Planner (chọn ý tưởng chưa dùng) → chống trùng theo tiêu đề/ý tưởng đã ghi → Generator (3 họ mẫu tham số hóa) → Validation → trạng thái `pending_review` (hoặc `failed`). Metadata ghi rõ `local-generator`, **không giả danh AI**.
- `src/lib/lab/store.ts` — lưu cục bộ (localStorage): component đã tạo, favorites, jobs, ideas, automation logs, settings.
- `src/lib/lab/api.ts` — client cho API §9; chỉ gọi khi đã cấu hình `VITE_DAILYUI_API_URL` hoặc nhập trong Cài đặt. Mọi trạng thái kết nối hiển thị **trung thực**: chưa cấu hình → ghi rõ "chưa kết nối", không bịa số liệu n8n.
- Playground: xem trước component thư viện + hộp cát HTML/CSS trong `<iframe sandbox="">` — mã lạ không bao giờ chạy trong app chính (§4.7, §6).

## 3. Trạng thái theo phase (§13)

| Phase | Trạng thái |
|---|---|
| 1 — Transformation (layout, Discover, Gallery, Detail, code viewer + copy) | ✅ Xong trong PR này |
| 2 — Backend & DB | 🚫 **Đã loại bỏ** — chủ repo chốt không làm backend (2026-11-29): xoá client API + tài liệu hợp đồng FastAPI/MongoDB; dữ liệu ở client (localStorage), tự động hoá qua n8n (Google Doc → duyệt → GitHub main) |
| 3 — AI Generation | ✅ Pipeline chạy ở client (planner + chống trùng + validation); AI thật gọi thẳng từ trình duyệt bằng key nhà cung cấp (OpenAI/Groq/Ollama/Sakana AI) nhập trong Cài đặt |
| 4 — n8n Automation | ✅ 3 workflow import-được trong `n8n/`: lưu Google Doc khi AI tạo xong, đẩy GitHub main + deploy khi duyệt, và `nightly-idea-generator` sinh component ngẫu hứng 00:00 hằng đêm + báo Gmail. (Workflow `daily-generation` cũ — vốn gọi backend API — đã xoá cùng đợt bỏ backend.) Trang Automation hiển thị trạng thái thật, không bịa kết nối |
| 5 — Quality | ✅ `npm test` + `npm run build` đạt trên bản PR (xem thân PR); các route đã khai báo đủ 10 route của §4 |

## 4. Cách chạy

```bash
npm install
npm run dev     # http://localhost:5173/
npm test
npm run build
```
