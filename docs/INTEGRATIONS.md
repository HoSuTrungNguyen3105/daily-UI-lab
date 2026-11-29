# Daily UI Lab — Tích hợp n8n → Google Doc → GitHub → Deploy

Luồng do chủ repo chốt ngày 2026-11-28:

```
App (client-only, không có backend — component lưu ở localStorage)
  │  AI tạo xong component
  ├─ POST webhook ─► n8n #1 ─► ghi vào Google Doc
  │  Chủ repo bấm Duyệt/Xuất bản
  └─ POST webhook ─► n8n #2 ─► đẩy file lên GitHub nhánh main
                                   └─► n8n gọi tiếp Actions workflow_dispatch
                                       = lệnh deploy (tương đương npm run deploy)
```

- n8n của chủ repo: **https://desktop-pnqioet.tail3bc25f.ts.net** (Tailscale Funnel → Docker n8n ở máy nhà, cổng 5678). App đã đặt sẵn địa chỉ này (đổi được trong trang Cài đặt, hoặc biến `VITE_N8N_URL`).
- Trình duyệt **không giữ** thông tin đăng nhập Google hay token GitHub. Mọi credential nằm trong n8n Credentials.
- Gửi thất bại (n8n tắt, Funnel chưa bật…) không mất dữ liệu: mục gửi được xếp vào **Hàng đợi** ở trang Tự động hóa, bấm **Gửi lại** khi n8n đã sẵn sàng.

## Bước 1 — Bật Funnel bền vững trên máy Windows

```powershell
& "C:\Program Files\Tailscale\tailscale.exe" funnel --bg 5678
```
(Để n8n/Funnel sống sót khi đóng cửa sổ PowerShell. Docker n8n phải đang chạy.)

## Bước 2 — Import các workflow vào n8n

Trong n8n (mở link trên): Workflows → Import from File, chọn lần lượt:

1. `n8n/save-to-google-doc.workflow.json` — webhook `POST /webhook/daily-ui-lab-save-doc`
2. `n8n/approve-push-github.workflow.json` — webhook `POST /webhook/daily-ui-lab-approve`
3. `n8n/nightly-idea-generator.workflow.json` — **tự chạy mỗi đêm 00:00** (múi giờ Asia/Ho_Chi_Minh đã đặt sẵn trong workflow)

## Workflow hằng đêm — tạo ngẫu hứng + báo về Gmail

Đúng yêu cầu của chủ repo: **mỗi đêm lúc 12h (00:00)**, workflow `nightly-idea-generator` tự chạy:

1. Ngẫu hứng chọn **1–2 ý tưởng mới** từ kho (12 theme × 3 họ component: Glow Button / Tilt Card / Progress Ring × 8 màu accent) và sinh đầy đủ JSX/CSS.
2. Gửi lưu vào **Google Doc** (gọi lại webhook của workflow Save Doc — workflow đó phải đang Active).
3. Gửi **email báo cáo về Gmail** của chủ repo: tiêu đề ghi tên các component mới, thân email kèm mô tả + toàn bộ mã JSX/CSS.

Việc cần làm trong n8n sau khi import: mở node **Send Gmail Report** → gắn credential **Gmail OAuth2** (đăng nhập Google của bạn) + sửa trường **Send to** thành email của bạn (đang để placeholder `THAY-BANG-EMAIL-CUA-BAN@gmail.com`) → bật **Active**. Muốn thử ngay không chờ tới nửa đêm: mở workflow → bấm **Execute Workflow** chạy tay 1 lần.
Lưu ý vận hành: máy nhà phải đang bật Docker n8n + Funnel lúc 00:00 thì lịch mới chạy (n8n self-host không có máy chủ bên ngoài đánh thức).

## Bước 3 — Gắn credential

**Google (cho workflow 1):** mở 2 node Google Docs → Credentials → Create new → đăng nhập tài khoản Google của bạn (OAuth2). Nếu node báo khác phiên bản, chọn lại thao tác "Update document → Insert text at end" trong giao diện node.

**GitHub (cho workflow 2):** tạo token tại GitHub → Settings → Developer settings → Fine-grained tokens, quyền **Contents: Read and write** trên repo `daily-UI-lab`. Trong n8n: Credentials → Header Auth: Name = `Authorization`, Value = `Bearer <token>`. Gắn credential này vào 2 node HTTP của workflow 2. **Token chỉ nhập trong n8n, không dán vào chat/không commit.**

## Bước 4 — Cấu hình trong app

Trang **Cài đặt**: địa chỉ n8n (đã có sẵn), **Google Doc ID** nếu muốn ghi dồn vào 1 Doc cố định (lấy ID trong link Doc; để trống = mỗi component một Doc mới), repo/nhánh đích (`HoSuTrungNguyen3105/daily-UI-lab` @ `main`), bật "Tự đẩy GitHub khi duyệt".

## Bước 5 — Kích hoạt & kiểm tra

1. Bật **Active** cho cả 2 workflow trong n8n.
2. Vào app → AI Generator → tạo 1 component → kiểm tra Google Doc đã có nội dung + trang Tự động hóa báo "Đã gửi".
3. Vào Sáng tạo hằng ngày → Duyệt/Xuất bản → kiểm tra repo có 2 file mới `src/generated/<slug>.tsx/.css` trên `main` và tab Actions của repo thấy workflow **Deploy Daily UI Lab** chạy xanh.

## Deploy hoạt động thế nào

- **Deploy chạy ngay trong n8n** (theo yêu cầu của chủ repo): workflow 2 sau khi push file lên `main` sẽ gọi tiếp `POST /actions/workflows/deploy.yml/dispatches` (workflow_dispatch) bằng chính GitHub token đó — đây là lệnh "npm deploy" của luồng. Token cần thêm quyền **Actions: Read and write** (cùng token với Contents).
- `.github/workflows/deploy.yml`: mỗi push lên `main` → `npm ci` → build với `VITE_BASE=/daily-UI-lab/` → đẩy `dist/` sang nhánh `gh-pages`. (Push lên main cũng tự kích hoạt file này qua `on.push`; bước dispatch trong n8n là lệnh deploy tường minh và chạy cả khi cần deploy lại không kèm push mới.)
- ⚠️ Nếu repo **chưa có** `deploy.yml`, bước dispatch trả 404 và bị bỏ qua (push vẫn thành công, web chưa cập nhật) — tạo file đó 1 lần theo mục dưới là xong.
- ⚠️ **File workflow này Muse không đẩy qua GitHub App được** (GitHub chặn app ghi vào `.github/workflows/` — lỗi 403 "Resource not accessible by integration"). Bạn tạo tay 1 lần trên máy Windows: tạo file `.github/workflows/deploy.yml` trong repo với nội dung dưới đây rồi commit/push:

```yaml
name: Deploy Daily UI Lab

on:
  push:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: write

concurrency:
  group: deploy-main
  cancel-in-progress: false

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm
      - run: npm ci
      - name: Build
        run: npm run build
        env:
          VITE_BASE: /daily-UI-lab/
      - name: Deploy dist to gh-pages branch
        uses: JamesIves/github-pages-deploy-action@v4
        with:
          folder: dist
          branch: gh-pages
          clean: true
```
- Chạy tay ở máy local: `npm run deploy` (script đã thêm, dùng gói `gh-pages`, tự chạy build trước qua `predeploy`).
- ⚠️ GitHub Pages cho **repo private** cần gói Pro hoặc chuyển repo sang public (giống bài học EduPlay). Nếu chưa bật được Pages, bản build vẫn nằm ở nhánh `gh-pages` và có thể phục vụ bằng host tĩnh khác (Netlify/Vercel trỏ vào repo, hoặc nginx/Docker sẵn có trong repo).

## Giới hạn trung thực

- "AI tạo" trong app: bộ tạo cục bộ (`local-generator`) hoặc AI thật bằng key nhà cung cấp nhập trong Cài đặt (xem `docs/AI_PROVIDERS.md`) — cả hai đều chảy tiếp vào luồng Doc/GitHub như nhau. App không có backend.
- Kiểm tra kết nối n8n trong app là kiểm tra mức "tới được instance", không kiểm tra credential bên trong workflow.
