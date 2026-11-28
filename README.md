# Presale AI – Frontend (Giai đoạn 5)

React + TypeScript + Vite, React Query, Socket.IO client, Recharts.

## Chạy
```bash
cp .env.example .env
npm install
npm run dev        # http://localhost:5173, proxy /api và /socket.io tới backend (mặc định :3000)
npm test           # kiểm thử RBAC và route guard
npm run build
```
Docker: `docker build -t presale-frontend .` (nginx phục vụ bản build và proxy `/api`, `/socket.io` tới service `backend:3000`).

## Trạng thái
- Giao diện đã hoàn chỉnh theo `docs/API_CONTRACT.md`: đăng nhập, RBAC, khách hàng/lead, dự án (tài liệu, 7 bước AI, theo dõi tiến trình realtime), ước lượng chỉnh tay, giá chỉ hiển thị, trung tâm phê duyệt, giám sát workflow n8n, nhật ký, dashboard.
- **Chưa có backend**, nên chưa chạy end-to-end được. Các giai đoạn 1–4 sẽ triển khai đúng hợp đồng này.
- Frontend không chứa dữ liệu giả; mọi số liệu lấy từ API.
