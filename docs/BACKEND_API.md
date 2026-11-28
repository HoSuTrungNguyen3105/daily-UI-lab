# Daily UI Lab — Hợp đồng Backend API (docs/TASKS.md §8–§10)

Backend đích: **FastAPI + MongoDB** (dùng lại database sẵn có của hệ thống, không tạo DB thứ hai). Frontend trong repo này đã có client (`src/lib/lab/api.ts`) và sẽ tự chuyển sang API khi `VITE_DAILYUI_API_URL` được đặt.

## Collections (MongoDB)

### `components`
`_id, name, slug (unique), description, category, tags[], framework, animation_type, preview_key, preview_config, source_code (jsx), css_code, html_code?, dependencies[], usage_example, generated_by, generation_id, status, favorites_count, created_at, updated_at, published_at`
Status: `generating | validating | pending_review | approved | published | rejected | failed` — không bao giờ publish component `failed`.

### `generation_jobs`
`_id, generation_type (manual|daily|automation), prompt, selected_idea, status, model, component_id, error_message, validation_summary, started_at, completed_at`

### `generation_ideas`
`_id, title, concept, category, uniqueness_notes, status (considered|used|rejected), created_at` — nguồn chống trùng cho Planner.

### `component_favorites`
`_id, user_id, component_id, created_at` (unique theo cặp user/component)

### `automation_logs`
`_id, workflow_id, execution_id, generation_id, status, error_message, started_at, completed_at`

### `automation_settings` (singleton theo user)
`daily_enabled, schedule (cron), auto_publish, model`

## Endpoints — prefix `/api/v1/daily-ui`

| Nhóm | Endpoint |
|---|---|
| Components | `GET /components` (query: q, category, framework, animation_type, sort, status) · `GET /components/{id}` · `POST /components` · `PATCH /components/{id}` · `DELETE /components/{id}` |
| Generation | `POST /generate` `{prompt?, generation_type}` → tạo job, chạy Planner → chống trùng → Generator → Validation, trả job · `GET /generations` · `GET /generations/{id}` · `POST /generations/{id}/retry` (tối đa 2 lần thử lại) |
| Publication | `POST /components/{id}/approve` · `POST /components/{id}/publish` (chỉ từ `approved`, hoặc `pending_review` khi auto-publish bật và validation đạt) · `POST /components/{id}/reject` |
| Favorites | `GET /favorites` · `POST /favorites/{component_id}` · `DELETE /favorites/{component_id}` |
| Automation | `GET /automation/status` (đọc từ n8n API + `automation_logs`, **không bịa số liệu**) · `GET /automation/history` · `POST /automation/trigger` (chống trùng job đang chạy) · `PATCH /automation/settings` |

## Quy tắc pipeline (server)

1. Planner đọc `components` + `generation_ideas`, sinh ý tưởng có cấu trúc (name, category, concept, style, interaction, animation, use_case, uniqueness).
2. Chống trùng: so khớp tiêu đề/danh mục/kỹ thuật với thư viện + kho ý tưởng; trùng biến thể nhỏ (đổi màu/border-radius) = loại.
3. Generator sinh JSX + CSS hoàn chỉnh, props tái dùng được, không thêm dependency ngoài danh mục cho phép.
4. Validation xác định trước khi lưu `pending_review`: biên dịch JSX/TS, parse CSS, kiểm tra dependency, render trong môi trường cô lập, quét mẫu nguy hiểm. Trượt → gửi lỗi cho AI sửa, tối đa 2 vòng → `failed`.
5. Mọi khóa/API key chỉ ở backend hoặc n8n credentials — không xuống frontend.

## n8n

Import `n8n/daily-generation.workflow.json`, đặt credentials: header auth gọi backend (`DAILYUI_API_TOKEN`) và thông tin n8n API nếu cần. Biến môi trường workflow: `DAILYUI_API_BASE` (ví dụ `https://api.example.com/api/v1/daily-ui`). Lịch chạy lấy từ `automation_settings` qua node `Get Settings`; workflow kiểm tra `daily_enabled` trước khi tạo.
