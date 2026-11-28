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
cp .env.example .env   # để trống VITE_DAILYUI_API_URL nếu chưa có backend
npm install
npm run dev            # http://localhost:5173/daily-ui-lab
npm test
npm run build
```

Docker: `docker build -t daily-ui-lab .` (nginx phục vụ bản build; SPA fallback đã có sẵn trong `nginx.conf`).

## Backend & n8n

- Hợp đồng API FastAPI + MongoDB: `docs/BACKEND_API.md`. Khi backend sẵn sàng, đặt `VITE_DAILYUI_API_URL` (hoặc nhập trong trang Cài đặt) — frontend tự gọi `/api/v1/daily-ui/*`.
- Workflow n8n tạo component hằng ngày: `n8n/daily-generation.workflow.json` (import vào n8n, gắn credential header-auth + biến `DAILYUI_API_BASE` rồi mới kích hoạt).
- Khi chưa có backend, ứng dụng chạy hoàn toàn cục bộ: thư viện khởi đầu là các component thật trong repo, dữ liệu người dùng (yêu thích, bản đã tạo, lịch sử, cài đặt) lưu ở localStorage — giao diện ghi rõ trạng thái này, không giả lập kết nối.
