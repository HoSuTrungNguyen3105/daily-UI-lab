# Daily UI Lab — AI-Powered Creative Component Studio

Nền tảng nơi AI sáng tạo một component UI mới mỗi ngày: khám phá, xem trước trực tiếp, xem mã nguồn và chép về dùng ngay trong dự án React của bạn.

> Project này được chuyển hướng hoàn toàn từ frontend "Presale AI" cũ theo đặc tả `docs/TASKS.md`. Báo cáo khảo sát (giữ / sửa / xóa) và trạng thái từng phase: `docs/IMPLEMENTATION.md`.

## Tính năng

- **Khám phá** (`/daily-ui-lab`): hero, sáng tạo mới nhất, nổi bật, mới xuất bản, danh mục, tìm kiếm.
- **Sáng tạo hằng ngày** (`/daily`): hàng chờ duyệt theo luồng Tạo → Kiểm tra → Chờ duyệt → Duyệt → Xuất bản (hỗ trợ chế độ tự xuất bản khi đạt kiểm tra).
- **Thư viện** (`/gallery`): tìm kiếm, lọc danh mục/framework/loại hiệu ứng, sắp xếp mới nhất/phổ biến/yêu thích.
- **Chi tiết component** (`/components/:id`): xem trước trực tiếp (desktop/mobile, toàn màn hình, đặt lại), tab JSX/CSS/Cách dùng, chép mã, chép toàn bộ, chép prompt tích hợp AI, yêu thích.
- **AI Generator** (`/generator`): pipeline Lên ý tưởng → Chống trùng → Tạo mã → Kiểm tra chất lượng → Lưu chờ duyệt.
- **Playground** (`/playground`): thử component + hộp cát HTML/CSS trong iframe sandbox tách biệt.
- **Yêu thích, Lịch sử tạo** (kèm kho ý tưởng chống lặp), **Tự động hóa** (trạng thái n8n trung thực — không bịa số liệu), **Cài đặt**.

## Chạy

```bash
cp .env.example .env   # chỉ còn biến n8n/base — app không có backend
npm install
npm run dev            # http://localhost:5173/daily-ui-lab
npm test
npm run build
```

Docker: `docker build -t daily-ui-lab .` (nginx phục vụ bản build; SPA fallback đã có sẵn trong `nginx.conf`).

## Kiến trúc: client-only + n8n (không có backend)

Chủ repo đã chốt **không làm backend** (2026-11-29, bản hợp đồng FastAPI + MongoDB cũ đã gỡ). Toàn bộ app chạy ở trình duyệt: thư viện component thật nằm trong repo, dữ liệu người dùng (yêu thích, bản đã tạo, lịch sử, cài đặt, key AI) lưu ở localStorage.

Luồng tự động duy nhất đi qua **n8n**:
- AI tạo component (bộ tạo cục bộ, hoặc AI thật bằng key OpenAI/Groq/Ollama/Sakana AI nhập trong Cài đặt) → app gọi webhook n8n **lưu vào Google Doc**.
- Chủ repo **duyệt** trong app → app gọi webhook n8n **đẩy thẳng file lên nhánh `main`** của repo này → GitHub Actions chạy deploy lên Pages.
- Mỗi đêm 00:00, workflow `nightly-idea-generator` trong n8n tự sinh 1–2 component ngẫu hứng, lưu Google Doc và gửi báo cáo về Gmail.

Chi tiết nối n8n: `docs/INTEGRATIONS.md` · Key AI: `docs/AI_PROVIDERS.md`.
