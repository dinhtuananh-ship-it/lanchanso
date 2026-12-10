# Routes

## Website học sinh

| Route | Chức năng |
| --- | --- |
| `/` | Giới thiệu dự án |
| `/training`, `/training/[slug]`, `/training/[slug]/[scenarioId]` | Luyện tập, phản hồi, tiến độ |
| `/clinic`, `/clinic/track` | Gửi và tra cứu phiếu ẩn danh |
| `/scan`, `/handbook`, `/sos` | Quét 3 Cờ Đỏ, cẩm nang, hướng dẫn sự cố |
| `/account/register`, `/account/login` | Đăng ký và đăng nhập học sinh |

## Admin

| Route | Chức năng |
| --- | --- |
| `/admin/login`, `/admin` | Đăng nhập, dashboard |
| `/admin/questions`, `/admin/questions/[id]` | Danh sách, xử lý, phản hồi phiếu |
| `/admin/users` | Xem tiến độ học sinh, khóa/mở tài khoản |
| `/admin/topics`, `/admin/scenarios` | CRUD chuyên đề và tình huống |
| `/admin/analytics` | Thống kê hiện có |

## API

- Public: `/api/topics`, `/api/scenarios`, `/api/scenarios/[id]`, `/api/practice/start`, `/api/practice/answer`, `/api/practice/progress`, `/api/practice/complete`, `/api/tickets`, `/api/tickets/lookup`, `/api/alerts`.
- Admin: `/api/admin/dashboard`, `/api/admin/tickets`, `/api/admin/tickets/[id]`, `/api/admin/tickets/[id]/replies`, `/api/admin/tickets/[id]/status`, `/api/admin/topics`, `/api/admin/topics/[id]`, `/api/admin/scenarios`, `/api/admin/scenarios/[id]`.
