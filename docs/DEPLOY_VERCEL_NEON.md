# Triển khai Vercel với Neon

## 1. Tạo database Neon

Tạo project PostgreSQL tại Neon. Lấy hai connection strings của cùng một database:

- Pooled URL cho `DATABASE_URL` (host chứa `-pooler`).
- Direct URL cho `DIRECT_URL` (host không chứa `-pooler`).

Giữ `sslmode=require` theo connection string Neon cung cấp. Không ghi các URL thật vào Git.

## 2. Cấu hình Vercel

Import repository này vào Vercel dưới dạng dự án Next.js. Trong **Settings → Environment Variables**, đặt cho Production:

| Biến | Giá trị |
| --- | --- |
| `DATABASE_URL` | Neon pooled URL |
| `DIRECT_URL` | Neon direct URL |
| `NEXTAUTH_SECRET` | Chuỗi ngẫu nhiên dài, riêng cho production |
| `NEXTAUTH_URL` | URL production của website, ví dụ `https://ten-du-an.vercel.app` |

`ADMIN_EMAIL` và `ADMIN_PASSWORD` chỉ cần cho bước seed Admin. Không cấu hình mật khẩu Admin mẫu. Dùng mật khẩu riêng tối thiểu 12 ký tự.

## 3. Migration và Admin đầu tiên

Trên máy quản trị, đặt `DATABASE_URL` và `DIRECT_URL` của Neon vào biến môi trường hoặc `.env` cục bộ. Chạy `npx prisma migrate deploy` để áp migration đã lưu. Lần đầu mới tạo database rỗng, chạy `npm run db:seed` để nạp 5 chuyên đề gốc và tạo Admin từ `ADMIN_EMAIL`, `ADMIN_PASSWORD`. Không chạy seed lặp trên database đã có nội dung do seed gốc có thể cập nhật nội dung mẫu.

## 4. Deploy

Vercel chạy `npm run build`, script này sinh Prisma Client trước khi build Next.js. Sau khi cấu hình biến môi trường, deploy Production. Khi đổi biến môi trường, redeploy để phiên bản mới nhận giá trị.

## Lưu ý trước production

- Rate limit hiện dùng bộ nhớ tiến trình, chưa chia sẻ giữa nhiều Vercel Functions. Cần thay bằng Redis hoặc dịch vụ rate limit phân tán.
- Ảnh phiếu đang lưu trong PostgreSQL; giới hạn kích thước request ở lớp edge/proxy và xem xét object storage khi tăng tải.
- Cần kiểm tra chính sách lưu giữ dữ liệu học sinh, backup Neon và quy trình khôi phục trước khi mở công khai.
