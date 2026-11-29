# Daily UI Lab — Khóa API các nhà cung cấp AI

Vào **Cài đặt → Khóa API — nhà cung cấp AI cho AI Generator** để nhập key. Có 4 nhà cung cấp:

| Nhà cung cấp | Lấy key ở đâu | Ghi chú |
|---|---|---|
| OpenAI | platform.openai.com/api-keys | Chuẩn Chat Completions, model mặc định `gpt-4o-mini` |
| Groq | console.groq.com/keys | Tương thích OpenAI API, có gói miễn phí, model mặc định `llama-3.3-70b-versatile` |
| Ollama | Không cần key | Chạy local ở `http://localhost:11434`, model mặc định `llama3.1`. Cần đặt `OLLAMA_ORIGINS=*` rồi khởi động lại Ollama để trình duyệt gọi được |
| Sakana AI | Theo tài khoản Sakana AI của bạn (key dạng `sk-sakana-…`) | `POST https://api.sakana.ai/v1/chat/completions`; payload đúng mẫu chính thức: `temperature: 0.7`, `max_tokens: 1024` |

## Cách hoạt động
- Ở **AI Generator**, chọn nguồn tạo: bộ tạo cục bộ (không cần key) hoặc nhà cung cấp đã bật + nhập key + model (hiện nhãn "sẵn sàng").
- App gọi thẳng từ trình duyệt tới nhà cung cấp, yêu cầu model trả JSON component → chạy cùng bộ kiểm tra chất lượng (validation) như pipeline cục bộ → vào hàng **Chờ duyệt** → duyệt xong vẫn theo luồng Google Doc / GitHub / deploy như cũ.
- Lỗi thường gặp được báo rõ trong app: key sai (401/403), sai model/Base URL (404), quá giới hạn (429), không kết nối được (mạng/CORS/Ollama chưa bật CORS).

## Riêng Sakana: đi qua cầu nối n8n (CORS)

`api.sakana.ai` không trả header CORS nên trình duyệt chặn mọi lời gọi trực tiếp (Network báo "CORS error"). Vì vậy riêng Sakana, app gọi qua workflow **Daily UI Lab — Sakana Proxy** trong n8n của chủ repo: webhook `POST {địa chỉ n8n}/webhook/daily-ui-lab-sakana` nhận `{ mode: "chat" | "models", apiKey, model, messages, temperature, max_tokens }`, n8n gọi `api.sakana.ai` phía server rồi trả nguyên kết quả về. Key chỉ đi qua n8n của chính chủ repo, không qua bên thứ ba. Điều kiện: máy nhà đang chạy n8n + workflow Sakana Proxy ở trạng thái Active.

## Chọn model

Model **không nhập tay**: ở Cài đặt, bấm **Tải danh sách model** — app gọi thẳng API của nhà cung cấp (`GET /v1/models` với OpenAI/Groq/Sakana, `GET /api/tags` với Ollama) bằng key đã lưu và liệt kê các model tài khoản của bạn thật sự dùng được; bạn chỉ việc chọn trong danh sách. Model đang dùng mà không còn nằm trong danh sách tải về vẫn được giữ nguyên để không phá cấu hình cũ.

## An toàn key
- Cách lưu giống MindFlow: key đã lưu **không bao giờ hiển thị lại** trong giao diện — chỉ còn trạng thái "Đã lưu key" và thời gian cập nhật gần nhất. Đổi key = nhập key mới rồi bấm **Lưu key** (ghi đè); có nút **Xoá key** riêng.
- Key chỉ lưu trong **localStorage của trình duyệt này**, chỉ gửi tới đúng nhà cung cấp khi bạn bấm Tạo.
- **Không** dán key vào chat, không commit key lên GitHub, không để key trong file `.env` của repo. Nếu lỡ lộ key, thu hồi và tạo key mới tại trang của nhà cung cấp.
